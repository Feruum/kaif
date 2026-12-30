// node render.mjs 16x9|9x16 scale out.mp4 | stills:DIR beats,... | perf
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const [,, song, fmt, scale, out, times] = process.argv;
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
await send('Runtime.enable'); await send('Page.navigate', {url: `${base}/proof/song.html?song=${song}&fmt=${fmt}&scale=${scale}${process.env.SMALL ? '&small=1' : ''}`});
for (let i = 0; i < 100; i++) { await zz(200); if (await ev('!!window.ready')) break; }
const dur = await ev('window.ready');
if (out.startsWith('stills:')) {             // times in seconds
  const dir = out.slice(7); fs.mkdirSync(dir, {recursive: true});
  for (const t of times.split(',').map(Number)) fs.writeFileSync(`${dir}/${t.toFixed(3).padStart(7, '0')}.jpg`, Buffer.from(await ev(`frame(${t}, false)`), 'base64'));
} else if (out.startsWith('events:')) {      // when the song stands at each place of the journey
  console.log(await ev(`JSON.stringify(Object.fromEntries([${out.slice(7)}].map(u => [u, TM.tOf(u)]).concat([['join', TM.joins[0] || null]])))`));
} else {
  const n = Math.round(dur * 30), t0 = Date.now();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', (process.env.SIZE ? 'scale=' + process.env.SIZE + ':flags=lanczos,' : '') + 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '12M', '-bufsize', '18M', '-threads', '6', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let i = 0; i < n; i++) { const buf = Buffer.from(await ev(`frame(${i / 30})`), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 == 0) console.log(i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', out, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await done(0);
