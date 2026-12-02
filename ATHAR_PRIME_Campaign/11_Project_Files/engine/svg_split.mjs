// Split a generated SVG sheet into individual shapes/clusters, snap fills to the Athar palette.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const [inp, outp, mode] = process.argv.slice(2);
const PAL = { '#3D1A6E': [61, 26, 110], '#6B3FA0': [107, 63, 160], '#00B4AA': [0, 180, 170], '#EDE7F6': [237, 231, 246], '#FFFFFF': [255, 255, 255] };
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<body>${fs.readFileSync(inp, 'utf8')}</body>`);
const paths = await p.evaluate(() => [...document.querySelectorAll('svg path, svg circle, svg rect, svg ellipse, svg polygon')].map(e => { const bb = e.getBBox(); const cs = getComputedStyle(e); return { tag: e.tagName, d: e.getAttribute('d'), outer: e.outerHTML, fill: cs.fill, stroke: cs.stroke, sw: parseFloat(cs.strokeWidth) || 0, bb: [bb.x, bb.y, bb.width, bb.height] }; }));
await b.close();
const snap = (rgb) => { const m = rgb.match(/\d+/g); if (!m) return null; const c = m.slice(0, 3).map(Number); let best = null, bd = 1e9; for (const [k, v] of Object.entries(PAL)) { const d = (c[0] - v[0]) ** 2 + (c[1] - v[1]) ** 2 + (c[2] - v[2]) ** 2; if (d < bd) { bd = d; best = k; } } // lavender-ish mid tones
  const lum = (c[0] + c[1] + c[2]) / 3; if (lum > 150 && lum < 232 && Math.abs(c[0] - c[2]) < 60) best = '#EDE7F6'; if (lum < 30) best = '#3D1A6E'; return best; };
let items = paths.filter(q => !(q.bb[2] > 1900 && q.bb[3] > 1900)).map(q => ({ d: q.d, fill: q.fill === 'none' ? 'none' : snap(q.fill), stroke: q.stroke === 'none' ? 'none' : snap(q.stroke), sw: q.sw, bb: q.bb }));
// cluster by bbox proximity
const M = mode === 'cluster' ? 24 : -1e9;
const par = items.map((_, i) => i); const find = i => par[i] === i ? i : (par[i] = find(par[i]));
const ov = (a, b) => a[0] - M < b[0] + b[2] && b[0] - M < a[0] + a[2] && a[1] - M < b[1] + b[3] && b[1] - M < a[1] + a[3];
if (mode === 'cluster' || mode === 'contain') for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i].bb, c = items[j].bb; const inside = (x, y) => x[0] >= y[0] - 2 && x[1] >= y[1] - 2 && x[0] + x[2] <= y[0] + y[2] + 2 && x[1] + x[3] <= y[1] + y[3] + 2; if (mode === 'cluster' ? ov(a, c) : (inside(a, c) || inside(c, a))) par[find(i)] = find(j); }
const groups = {}; items.forEach((it, i) => (groups[find(i)] ||= []).push(it));
const out = Object.values(groups).map(g => { const x0 = Math.min(...g.map(s => s.bb[0])), y0 = Math.min(...g.map(s => s.bb[1])), x1 = Math.max(...g.map(s => s.bb[0] + s.bb[2])), y1 = Math.max(...g.map(s => s.bb[1] + s.bb[3])); return { vb: [x0, y0, x1 - x0, y1 - y0].map(v => +v.toFixed(1)), paths: g.map(s => ({ d: s.d, fill: s.fill, stroke: s.stroke, sw: s.sw })) }; }).filter(g => g.vb[2] > 40 && g.vb[3] > 40).sort((a, b) => (Math.round(a.vb[1] / 300) - Math.round(b.vb[1] / 300)) || a.vb[0] - b.vb[0]);
fs.writeFileSync(outp, 'window.ASSETS=window.ASSETS||{};window.ASSETS[' + JSON.stringify(outp.split('/').pop().replace('.js', '')) + ']=' + JSON.stringify(out) + ';');
console.log(outp, out.length, out.map(g => g.vb.map(Math.round).join(',') + ' n=' + g.paths.length + ' ' + [...new Set(g.paths.map(q => q.fill))].join('/')).join(' | '));
