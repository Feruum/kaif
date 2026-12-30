// One film = one folder: scene.js, a/*.webp, optional words.lrc and font.
// node render.mjs DIR 9x16|16x9 SCALE out.mp4            the film without sound, 30 fps
// node render.mjs DIR 9x16|16x9 SCALE stills:OUTDIR 0.5,1.2,...   single frames with the same shutter as the film; stills of an earlier run in OUTDIR are removed
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import os from 'node:os'; import {fileURLToPath} from 'node:url';
const [,, dir0, fmt, scale, out, times] = process.argv;
if (!out) { console.log('node render.mjs DIR 9x16|16x9 SCALE out.mp4 | stills:OUTDIR t,t,...'); process.exit(2); }
const B = path.dirname(fileURLToPath(import.meta.url));
const types = {'.js':'text/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.json':'application/json','.lrc':'text/plain; charset=utf-8','.ttf':'font/ttf','.woff2':'font/woff2'};
const roots = { '/e/': B, '/p/': path.resolve(dir0) };
const CHROME = process.env.CHROME || ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser'].find(n => (process.env.PATH || '').split(':').some(d => fs.existsSync(path.join(d, n)))) || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const k = Object.keys(roots).find(k => u.startsWith(k)); const f = k && path.join(roots[k], u.slice(k.length));
  if (!f || u.includes('..') || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'flight-'));
const c = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--hide-scrollbars', '--no-first-run', ...(process.env.CHROME_FLAGS ?? '--use-angle=gl --enable-gpu --ignore-gpu-blocklist').split(' ').filter(Boolean), 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']}); let log = ''; c.stderr.on('data', d => log = (log + d).slice(-3000)); c.on('error', e => { console.error('Chrome did not start:', e.message, '- set CHROME to its path'); process.exit(1); });
const zz = ms => new Promise(r => setTimeout(r, ms));
async function done(code) { c.kill(); await zz(600); try { fs.rmSync(prof, {recursive: true, force: true, maxRetries: 10, retryDelay: 200}); } catch {} srv.close(); process.exit(code); }
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => done(1));
let port; for (let i = 0; i < 100 && !port; i++) { await zz(100); try { port = fs.readFileSync(prof + '/DevToolsActivePort', 'utf8').split('\n')[0]; } catch {} }
let tab; for (let i = 0; i < 50 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type == 'page'); } catch {} await zz(100); }
if (!tab) { console.error('Chrome opened no page. No GPU? CHROME_FLAGS="--use-angle=swiftshader"\n' + log); await done(1); }
let broken = null; const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const p = {};
ws.onmessage = m => { m = JSON.parse(m.data); if (m.id) p[m.id](m); else if (m.method == 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; broken ??= (d.exception?.description || d.text) + `\n  ${(d.url || '').split('/').pop()}:${d.lineNumber + 1}`; } };
const send = (method, params = {}) => new Promise(r => { p[++id] = r; ws.send(JSON.stringify({id, method, params})); });
const ev = async e => { const m = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (m.result?.exceptionDetails) { console.log('ERR', m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text); await done(1); } return m.result.result.value; };
await send('Runtime.enable'); await send('Page.navigate', {url: `${base}/e/film.html?fmt=${fmt}&scale=${scale}`});
for (let i = 0; i < 100; i++) { await zz(200); if (broken) { console.error('scene.js did not load:', broken, /already been declared/.test(broken) ? '\n  That name belongs to the engine: rename yours, or wrap the film in { ... }' : ''); await done(1); } if (await ev('!!window.ready')) break; }
if (await ev('typeof Film.draw') != 'function') { console.error('scene.js must set Film.draw = t => { ... }'); await done(1); }
const dur = await ev('window.ready');
if (out.startsWith('stills:')) {             // times in seconds
  const dir = out.slice(7); fs.mkdirSync(dir, {recursive: true}); for (const f of fs.readdirSync(dir)) if (/^\d{3}\.\d{3}\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
  for (const t of times.split(',').map(Number)) fs.writeFileSync(`${dir}/${t.toFixed(3).padStart(7, '0')}.jpg`, Buffer.from(await ev(`frame(${t})`), 'base64'));
} else {
  const n = Math.round(dur * 30), t0 = Date.now();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', (process.env.SIZE ? 'scale=' + process.env.SIZE + ':flags=lanczos,' : '') + 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '12M', '-bufsize', '18M', '-threads', '6', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let i = 0; i < n; i++) { const buf = Buffer.from(await ev(`frame(${i / 30})`), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 == 0) console.log(i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); const bad = await new Promise(r => ff.on('close', r)); if (bad) { console.error('ffmpeg failed with code', bad); await done(1); } console.log('done', out, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await done(0);
