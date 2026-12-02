import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright'); import fs from 'node:fs';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1000,height:1000}});
for(let i=2;i<process.argv.length;i+=2){ const svg=fs.readFileSync(process.argv[i],'utf8'); await p.setContent(`<body style="margin:0;background:#fff">${svg.replace('<svg','<svg style="width:1000px;height:1000px"')}</body>`); await p.screenshot({path:process.argv[i+1]}); }
await b.close();
