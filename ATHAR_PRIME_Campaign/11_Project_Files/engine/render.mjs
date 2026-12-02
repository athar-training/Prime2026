// ATHAR PRIME — deterministic frame renderer
// usage: node engine/render.mjs <videoDir> <out.mp4> [--from 0] [--to DUR] [--fps 30] [--workers 4] [--scale 1] [--stills 1.2,3.4]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const args = process.argv.slice(2);
const videoDir = path.resolve(args[0]);
const out = path.resolve(args[1]);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : d; };
const fps = +opt('fps', 30), workers = +opt('workers', 4), scale = +opt('scale', 1);
const stills = opt('stills', null);
const sub = +opt('sub', 1), shutter = +opt('shutter', 0.6);   // temporal supersampling: sub samples per output frame, averaged over `shutter` of the frame interval (true motion blur)
const root = path.resolve(videoDir, '..', '..');           // 11_Project_Files

// tiny static server so fonts/images load with normal CORS behaviour
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, buf) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' }); res.end(buf); });
});
await new Promise(r => server.listen(0, r));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/${path.relative(root, videoDir)}/index.html`;

const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] });
async function openPage() {
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.error('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto(url);
  await page.waitForFunction('window.__ready === true', null, { timeout: 120000 });
  return page;
}
const first = await openPage();
const DUR = await first.evaluate('window.DURATION');
fs.writeFileSync(out.replace(/\.mp4$/, '') + '.sfx.json', JSON.stringify(await first.evaluate('window.SFX||[]')));
const from = +opt('from', 0), to = +opt('to', DUR);

if (stills) {
  fs.mkdirSync(out, { recursive: true });
  for (const s of stills.split(',')) {
    const t = +s; await first.evaluate(t => window.__seek(t), t);
    await first.screenshot({ path: path.join(out, `t${t.toFixed(2).padStart(5, '0')}.png`) });
  }
  await browser.close(); server.close(); process.exit(0);
}

const f0 = Math.round(from * fps) * sub, f1 = Math.round(to * fps) * sub, total = f1 - f0;
const tmp = out.replace(/\.mp4$/, '') + '_frames'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const t0 = Date.now();
let done = 0;
async function work(w, page) {
  for (let i = w; i < total; i += workers) {
    const f = f0 + i;
    await page.evaluate(t => window.__seek(t), f / (fps * sub));
    if (sub > 1) await page.screenshot({ path: path.join(tmp, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 97 });
    else await page.screenshot({ path: path.join(tmp, `f${String(i).padStart(5, '0')}.png`), type: 'png' });
    done++; if (done % 150 === 0) console.log(`${done}/${total} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
const pages = [first]; for (let w = 1; w < workers; w++) pages.push(await openPage());
await Promise.all(pages.map((p, w) => work(w, p)));
await browser.close(); server.close();
const K = Math.max(1, Math.round(sub * shutter));
const vf = (sub > 1 ? `tmix=frames=${K}:weights='${Array(K).fill(1).join(' ')}',select='not(mod(n-${K - 1}\\,${sub}))',setpts=N/(${fps}*TB),` : '') + 'scale=1080:1920:flags=lanczos,format=yuv420p';
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps * sub), '-i', path.join(tmp, sub > 1 ? 'f%05d.jpg' : 'f%05d.png'), '-vf', vf, '-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`rendered ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`);
