exec(open('mk3.py').read().split("open('scene3.src.js','w')")[0])
r("tilt = 0, sink = .2, lift = 0, haze = 0 } = {}","tilt = 0, sink = .2, lift = 0, haze = 0, gnd = 0 } = {}")
# calmer ridge: a wide average of the skyline, so neighbours do not tumble into each other
r("by = (y(l.x - l.cw * .35) + y(l.x) + y(l.x + l.cw * .35)) / 3 + cap * sink; rr = Math.atan2(y(l.x + l.cw * .5) - y(l.x - l.cw * .5), l.cw) * tilt;","const e = z => { let q = 0; for (let i = -3; i <= 3; i++) q += y(z + i * size * .22); return q / 7; }; by = Math.max(e(l.x), y(l.x)) * .5 + e(l.x) * .5 + cap * sink; rr = clamp(Math.atan2(e(l.x + size * .4) - e(l.x - size * .4), size * .8) * tilt, -.16, .16);")
r("  g.save(); face(size); const each = fn","  g.save(); if (gnd) { g.beginPath(); g.rect(-900, -900, W + 1800, 900 + y + size * .1); g.clip(); } face(size); const each = fn")
s=s.replace("sink: .3, tilt: .8, haze: hz","sink: .15, tilt: .5, haze: hz").replace("sink: .26, tilt: .5,","sink: .14, tilt: .35,").replace("sink: .3, tilt: .85,","sink: .15, tilt: .5,").replace("sink: .28, tilt: .8,","sink: .15, tilt: .5,")
r("NW = P(1250, 1000)","NW = P(1250, 900)")
r("aw = P(1080, 960)","aw = P(1080, 880)")
# the count opens at once
r("/ 3200 : l.n","/ 9000 - .05 : l.n");r("brush ? .2 : .16)","brush ? .2 : .1)")
# steppe words
r("o = { c: '#ffd400', deep: '#5b1a12', end: 14.5 }, x = W * .5 - (t - 10.4) * 50","o = { c: '#ff3f9e', deep: '#4a0a34', end: 14.5, gnd: 1 }, x = W * .5 - (t - 10.4) * 22")
s=s.replace("HZ + 150, W * .92, H","HZ + 150, W * .84, H").replace("HZ + 372, W * .94, H","HZ + 372, W * .84, H").replace("HZ + 150, W * .88, H","HZ + 150, W * .84, H")
# day roofs
s=s.replace("{ c: '#ffd400', hits: hs }","{ c: '#ffd400', hits: hs, gnd: 1 }");r("{ c: '#1fe06a', deep: '#0b2f6b' }); }\n    g.save()","{ c: '#1fe06a', deep: '#0b2f6b', gnd: 1 }); }\n    g.save()")
r("RBASE - H * .1 - 62 -","RBASE - H * .1 - 92 -")
# last word: planted among the houses in the wide frame
r("JB = P(925, 1455)","JB = P(985, 1455)")
r("haze: 'rgba(26,28,84,A)', end: 26.3 }); }, () => {});","haze: 'rgba(26,28,84,A)', end: 26.3 }); }, () => { if (P(1, 0)) rise('JYLAMA', [25.5], t, JX, JB, JW, JH, { c: '#1fe06a', deep: '#0b2f6b', end: 26.3, hits: [[26, HB[0]]], haze: 'rgba(30,20,60,A)' }); });")
r("rise('JYLAMA', [25.5], t, JX, JB, JW, JH, { c: '#1fe06a', deep: '#0b2f6b', end: 26.3, hits: [[26, HB[0]]] }); g.save()","if (P(0, 1)) rise('JYLAMA', [25.5], t, JX, JB, JW, JH, { c: '#1fe06a', deep: '#0b2f6b', end: 26.3, hits: [[26, HB[0]]], gnd: 1 }); g.save()")

# letters whose foot or tail carries the meaning hop a little higher over the ridge
r("+ cap * sink; rr =","+ cap * (sink - ('ÇĢŞL'.includes(l.ch) ? .22 : 0)); rr =")
# steppe words go in front of the herd, behind the runner
i=s.index("  seen(c, .75, () => { const o = { c: '#ff3f9e'");j=s.index("\n",i)+1;ln=s[i:j];s=s[:i]+s[j:]
r("  run('krun', 15, LX, LY, LH, 1);",ln+"  run('krun', 15, LX, LY, LH, 1);")
r("w = W * P(.62, .94), o = {","w = W * P(.52, .86), o = {")
r("WX = W * P(.64, .5)","WX = W * P(.61, .5)");r("WW = W * P(.64, .92)","WW = W * P(.56, .84)")
# wide finale: the word climbs the houses, the bull stands on it
r("const JX = P(1180, 540), JW = P(1000, 1000), JB = P(985, 1455), JH = H * P(.2, .12), JT = JB - capH('JYLAMA', JW, JH)","const HR = skyline('fn2', FX, FY, FW, FH), JX = P(1340, 540), JW = P(900, 1000), JH = H * P(.18, .12), JB = P(HR(1470) + 20, 1455), JT = JB - capH('JYLAMA', JW, JH)")
r("HB = [P(1330, 500)","HB = [P(1470, 500)")
r("if (P(1, 0)) rise('JYLAMA', [25.5], t, JX, JB,","if (P(1, 0)) rise('JYLAMA', [25.5], t, JX, HR,")
r("haze: 'rgba(30,20,60,A)' }); });","tilt: .5, sink: .12 }); });")
r("P([['kjoy', 760, 2], ['bjoy', 930, 5]],","P([['kjoy', 1010, 2]],")
r("fig(n, DANCE[(hard(t, 14) + i) % 14], x, JT + 6 - 26 * BEAT(t), P(270, 250));","fig(n, DANCE[(hard(t, 14) + i) % 14], x, JT + P(-100, 6) - 26 * BEAT(t), P(210, 250));")

r("stone(c, t0, -160 *","stone(c, t0, P(-60, -160) *")
r("from = null, brush = 0 } = {}","from = null, brush = 0, fade = .28 } = {}");r("q = seg(t, end, end + .28)","q = seg(t, end, end + fade)")
r("{ from: WC, end: e - .1 }","{ from: WC, end: e - .06, fade: .08 }")
r("RBASE - H * .1 - 92 -","RBASE - H * .1 - 128 -")
open('scene3.src.js','w').write(s)
