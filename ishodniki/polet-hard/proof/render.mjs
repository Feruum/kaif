// node render.mjs 16x9|9x16 scale out.mp4 | stills:DIR beats,... | perf
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const [,, fmt, scale, out, times] = process.argv;
const B = path.dirname(fileURLToPath(import.meta.url)), J = path.dirname(B), KAIF = path.resolve(J, '../..');
const types = {'.js':'text/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.json':'application/json','.lrc':'text/plain; charset=utf-8','.ttf':'font/ttf'};
const roots = { '/proof/': B, '/engine/': J + '/engine', '/art/': J + '/art', '/fig/': KAIF + '/assets/fig', '/songs/': KAIF + '/edits/songs', '/fonts/': KAIF + '/edits/fonts', '/font/': J + '/font', '/blade/': J + '/blade', '/petro/': J + '/petro' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const k = Object.keys(roots).find(k => u.startsWith(k)); const f = k && path.join(roots[k], u.slice(k.length));
  if (process.env.LOG && f && fs.existsSync(f)) fs.appendFileSync(process.env.LOG, f + '\n');
  if (!f || u.includes('..') || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
const prof = fs.mkdtempSync(path.join(B, 'prof-'));
const c = spawn('google-chrome-stable', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--hide-scrollbars', '--no-first-run', ...(process.env.CHROME_FLAGS || '').split(' ').filter(Boolean), 'about:blank'], {stdio: 'ignore'});
const zz = ms => new Promise(r => setTimeout(r, ms));
async function done(code) { c.kill(); await zz(600); try { fs.rmSync(prof, {recursive: true, force: true, maxRetries: 10, retryDelay: 200}); } catch {} srv.close(); process.exit(code); }
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => done(1));
let port; for (let i = 0; i < 100 && !port; i++) { await zz(100); try { port = fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0]; } catch {} }
let tab; for (let i = 0; i < 50 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page'); } catch {} await zz(100); }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const p = {};
ws.onmessage = m => { m = JSON.parse(m.data); if (m.id) p[m.id](m); else if (m.method == 'Runtime.exceptionThrown') console.log('EXC', m.params.exceptionDetails.exception?.description); };
const send = (method, params = {}) => new Promise(r => { p[++id] = r; ws.send(JSON.stringify({id, method, params})); });
const ev = async e => { const m = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (m.result?.exceptionDetails) { console.log('ERR', m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text); await done(1); } return m.result.result.value; };
await send('Runtime.enable'); await send('Page.navigate', {url: `${base}/proof/page.html?fmt=${fmt}&scale=${scale}${process.env.SMALL ? '&small=1' : ''}`});
for (let i = 0; i < 100; i++) { await zz(200); if (await ev('!!window.ready')) break; }
const dur = await ev('window.ready');
if (out.startsWith('stills:')) {
  const dir = out.slice(7); fs.mkdirSync(dir, {recursive: true});
  const list = times.split(',').map(Number);   // beats
  for (const u of list) if (await ev(`Journey.prepare(${u} / Journey.beats).then(() => 1)`)) fs.writeFileSync(`${dir}/${u.toFixed(3).padStart(7, '0')}.jpg`, Buffer.from(await ev(`frame(${u} * B, false)`), 'base64'));
} else if (out === 'raf') {
  // paced by the display loop, the way a scrolled page draws; forward and back over scenes 1-4
  console.log(await ev(`(async () => { document.body.appendChild(document.getElementById('c')); const g = document.getElementById('c').getContext('2d'); Journey.warm(g); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); const cpu = [], gap = []; let last = 0, peak = 0; for (let i = 0; i < 1200; i++) { const u = (i < 600 ? i : 1199 - i) / 600 * 63.9; const ts = await new Promise(requestAnimationFrame); peak = Math.max(peak, Journey.memory()); const a = performance.now(); draw(g, u); cpu.push(performance.now() - a); if (last) gap.push(ts - last); last = ts; } const q = (v, f) => +v.slice().sort((a, b) => a - b)[Math.min(v.length - 1, v.length * f | 0)].toFixed(1); return JSON.stringify({ frameGap: { median: q(gap, .5), p90: q(gap, .9), p99: q(gap, .99) }, drawCall: { median: q(cpu, .5), p90: q(cpu, .9), max: q(cpu, 1) }, over20ms: gap.filter(x => x > 20).length, of: gap.length, loadMs: Math.round(window.loadMs), decodedMB: Math.round(Journey.memory() / 1048576), peakMB: Math.round(peak / 1048576), slowAt: gap.map((x, i) => [i, +x.toFixed(0)]).filter(x => x[1] > 34).slice(0, 12) }); })()`));
} else if (out === 'mem') {
  console.log(await ev(`JSON.stringify([...Object.entries(Journey.img), ...Object.entries(Journey.art)].map(([k, e]) => [k, +((e.bytes || 0) / 1048576).toFixed(1), e.im.width, e.im.height]).sort((a, b) => b[1] - a[1]))`));
} else if (out === 'det') {
  // the same beat must look the same after flying forwards, flying backwards and landing on it cold
  const us = []; for (let u = .5; u < 64; u += 1) us.push(u);
  console.log(await ev(`(async () => { const us = ${JSON.stringify(us)}; const s = document.createElement('canvas'); s.width = 192; s.height = Math.round(192 * cv.height / cv.width); const sg = s.getContext('2d', { willReadFrequently: true }); const shot = u => { draw(G, u); sg.drawImage(cv, 0, 0, s.width, s.height); return sg.getImageData(0, 0, s.width, s.height).data; }; const keys = () => [...Object.keys(Journey.img), ...Object.keys(Journey.art)];
    const fwd = [], bwd = [], cold = [];
    await Journey.load('/', { small: false }); for (const u of us) { await Journey.prepare(u / 64); fwd.push(shot(u)); }
    for (let i = us.length - 1; i >= 0; i--) { await Journey.prepare(us[i] / 64); bwd[i] = shot(us[i]); }
    for (const u of us) { await Journey.load('/', { at: u / 64 }); await Journey.prepare(u / 64); cold.push(shot(u)); }
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]) > 40) n++; return +(400 * n / a.length).toFixed(1); };
    return JSON.stringify(us.map((u, i) => [u, diff(fwd[i], cold[i]), diff(bwd[i], cold[i])]).filter(x => x[1] > .3 || x[2] > .3)); })()`));
} else if (out === 'perf') {
  // plain draw cost, as a scrolled page would pay it (one sample, forced flush by reading a pixel)
  console.log(await ev(`(async () => { const r = []; let peak = 0; for (let u = .5; u < 32; u += .25) { await Journey.prepare(u / Journey.beats); draw(G, u); G.getImageData(0,0,1,1); const a = performance.now(); for (let k = 0; k < 4; k++) draw(G, u + k * .08); G.getImageData(0,0,1,1); r.push([u, (performance.now() - a) / 4]); peak = Math.max(peak, Journey.memory()/1048576); } const v = r.map(x => x[1]).sort((a,b)=>a-b); return JSON.stringify({median: v[v.length>>1], p90: v[v.length*.9|0], max: v[v.length-1], worst: r.sort((a,b)=>b[1]-a[1]).slice(0,5), mb: Journey.memory()/1048576, mbPeak: peak}); })()`));
} else {
  const from = +(process.env.FROM || 0), n = Math.round((+(process.env.TO || dur) - from) * 30), t0 = Date.now();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', (process.env.SIZE ? 'scale=' + process.env.SIZE + ':flags=lanczos,' : '') + 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '12M', '-bufsize', '18M', '-threads', '6', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let i = 0; i < n; i++) { if (i % 12 == 0) await ev(`Journey.prepare(${from + i / 30} / B / Journey.beats).then(() => 1)`); const buf = Buffer.from(await ev(`frame(${from + i / 30})`), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 == 0) console.log(i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', out, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await done(0);
