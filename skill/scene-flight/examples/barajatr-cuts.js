// The other two songs: their excerpt, tempo and timing map. A part is a list of [beat, journey beat] points;
// between points the camera glides on a monotone spline. Two parts that do not touch are joined by the page.
const CUTS = {
  // slow and wide: one unbroken glide, the sky, the steppe, the hunt and the lake are given the most time
  epic: { song: 'epic', start: 95.14, dur: 31.17, bpm: 77, pump: 0, parts: [
    [[0, .7], [2, 4.3], [5.5, 7.9], [10.5, 15.2], [12.5, 17.9], [18, 25.2], [22.5, 32], [27.5, 38.4], [28.7, 40.4], [33.2, 48.45], [36.3, 57], [36.9, 58.2], [40, 63.9]]] },
  // fast, starting on the gold: fight, snow, leopard, stone, sun, and round through the yurt and the steppe back into the gold
  poster: { song: 'poster', start: 64.712, dur: 24.0, bpm: 140, pump: .6, parts: [
    [[0, 39.9], [8, 48.4], [15.8, 57.1], [16.8, 58.8], [23, 63.7]],
    [[23, 5.1], [26, 7.7], [34, 17.9], [40, 25.5], [44, 32], [52, 38.6], [56, 40.3]]] },
};
// monotone cubic through the points (Fritsch-Carlson), so speed changes without jerks and never runs back
function spline(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : 2 / (1 / d[i - 1] + 1 / d[i]));
  return x => {
    let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
function timing(cut) {
  const B = 60 / cut.bpm, S = cut.parts.map(p => ({ a: p[0][0], b: p[p.length - 1][0], f: spline(p) }));
  const u = t => { let b = Math.max(0, t / B); if (cut.pump) b -= cut.pump / (2 * Math.PI) * Math.sin(2 * Math.PI * b); const s = S.find(s => b < s.b) || S[S.length - 1]; return Math.min(63.95, s.f(Math.max(s.a, Math.min(s.b, b)))); };
  // the first moment the journey stands at a given place
  const tOf = x => { for (let t = 0; t < cut.dur; t += .005) if (u(t) >= x && u(t) - x < .5) return t; return null; };
  return { B, u, tOf, joins: S.slice(1).map(s => s.a * B) };
}
