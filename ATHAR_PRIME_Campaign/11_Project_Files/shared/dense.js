/* ATHAR PRIME — dense showcase engine (v3)
   A wall of trainee work is on screen for the whole film; the wall's motion is a pure function of time.
   DENSE({ mode:'columns'|'rows'|'diag'|'wheel'|'mosaic'|'zoom', voice:'f'|'m', text:{...} })                      */
(function(){
gsap.registerPlugin(CustomEase);
const C = { ink:'#3D1A6E', purple:'#6B3FA0', teal:'#00B4AA', mute:'#9388B3', bg:'#F5F4F9', track:'#D6CCE9' };
const EZ = { out:CustomEase.create('out','0.16,1,0.3,1'), io:CustomEase.create('io','0.76,0,0.18,1'), inn:CustomEase.create('inn','0.7,0,0.84,0'), soft:CustomEase.create('soft','0.45,0,0.2,1'),
  settle:CustomEase.create('settle','M0,0 C0.1,0.62 0.17,1.03 0.4,1.018 0.6,1.006 0.8,1 1,1') };
const VT = {   // word times per voice
  f:{ s:[[.40,.96],[2.0,2.24,3.04],[4.8,5.04,5.2,5.56,6.04],[6.8,7.16,7.28,7.68],[8.26,8.56,9.04],[9.84,10.32,10.72],[12.54,12.88,13.4,13.64,14.08],[15.22,15.38,15.8],[16.58,16.86,17.44],[20.42,21.12,21.72]],
      out:[1.85,4.5,6.55,8.1,9.6,12.3,14.8,16.4,19.7,22.7], kick:[0,2.0,4.76,6.77,8.24,9.8,12.52,15.02,16.56,18.08,20.08,23.0],
      offer:{ card:22.9, brand:23.3, old:24.0, label:[24.48,24.8,25.2], neu:25.0, days:25.5, cta:25.92 } },
  m:{ s:[[.40,.96],[1.92,2.16,2.88],[4.7,4.96,5.12,5.48,5.96],[6.72,7.04,7.2,7.52],[8.1,8.4,8.8],[9.62,10.0,10.48],[12.24,12.56,12.9,13.24,13.68],[14.9,15.04,15.42],[16.3,16.46,17.06],[20.02,20.72,21.32]],
      out:[1.8,4.5,6.5,7.98,9.48,12.1,14.4,16.14,19.4,22.4], kick:[0,1.92,4.68,6.69,8.08,9.6,12.2,14.56,16.28,17.6,19.64,22.69],
      offer:{ card:22.6, brand:23.0, old:23.6, label:[24.1,24.42,24.74], neu:24.95, days:25.3, cta:25.52 } } };
const LINESRC = [ [['تطبيقات'],['متدربينا']], [['بعد'],['أسبوعين','t'],['فقط']], [['ولسّا','m'],['ما','m'],['كملنا','m'],['الثلاثة'],['أشهر']], [['الفرصة'],['ما'],['راحت'],['عليك']],
  [['تقدر','p'],['تكمّل','p'],['معاهم','p']], [['متبقّي','m'],['شهرين','p'],['ونص','p']], [['وتقدر','m'],['تشوف','m'],['تسجيل'],['الدورات'],['السابقة']],
  [['مو','p'],['أعمال'],['مدربين']], [['ولا','p'],['مصممين'],['محترفين']], [['تطبيقات'],['فعلية','t'],['للمتدربين']] ];

window.DENSE = function(cfg){
  window.DURATION = 30; window.SFX = [];
  const sfx = (t,name,gain=1) => window.SFX.push({ t, name, gain });
  const stage = document.querySelector('#stage'), V = VT[cfg.voice], DW = window.DW, N = DW.length;
  const wall = document.createElement('div'); wall.id = 'wall'; stage.appendChild(wall);
  const mk = (i, hi) => { const im = new Image(); im.src = (hi ? '../../shared/works/' : '../../shared/works_s/') + DW[i][0] + '.jpg'; im.className = 'tile'; wall.appendChild(im); return im; };
  /* advance of the wall: steady speed + a kick at the start of every sentence */
  const g = x => x <= 0 ? 0 : 1 - Math.pow(1 - Math.min(x/.7, 1), 3);
  const ADV = (t, base, kick) => base*t + V.kick.reduce((a,k) => a + kick*g(t-k), 0);
  V.kick.forEach((k,i) => { if (i) sfx(k,'soft_swish',.45); });
  let place;                                                           // (t) → positions

  if (cfg.mode === 'columns' || cfg.mode === 'rows' || cfg.mode === 'diag') {
    const horiz = cfg.mode !== 'columns', L = cfg.lanes || (horiz ? 5 : 4), gap = 14;
    const span = cfg.mode === 'diag' ? 2500 : (horiz ? 1920 : 1080), run = cfg.mode === 'diag' ? 2600 : (horiz ? 1080 : 1920);
    const lw = (span - gap*(L+1))/L, lanes = [...Array(L)].map(() => ({ items:[], len:0 }));
    const reps = cfg.mode === 'diag' ? 2 : 1;
    for (let r = 0; r < reps; r++) DW.forEach((w,i) => { const ln = lanes[(i + r*2) % L], size = horiz ? lw*w[1] : lw/w[1]; ln.items.push({ el:mk(i), pos:ln.len, size, ar:w[1] }); ln.len += size + gap; });
    const sp = [1, .82, 1.16, .9, 1.08, .86, 1.12];
    if (cfg.mode === 'diag') { wall.style.cssText += `width:${run}px;height:${span}px;left:${540-run/2}px;top:${960-span/2}px;transform:rotate(-13deg);transform-origin:50% 50%`; }
    place = t => lanes.forEach((ln,k) => { const dir = k % 2 ? 1 : -1, off = dir*ADV(t, cfg.speed || 150, cfg.kick || 240)*sp[k] + k*137;
      ln.items.forEach(it => { let p = ((it.pos + off) % ln.len + ln.len) % ln.len; if (p > ln.len - it.size - 2) p -= ln.len;     // wrap
        const vis = p < run && p + it.size > 0; it.el.style.display = vis ? 'block' : 'none'; if (!vis) return;
        const a = gap + k*(lw+gap);
        if (horiz) Object.assign(it.el.style, { width:it.size+'px', height:lw+'px', transform:`translate(${p}px,${a}px)` });
        else Object.assign(it.el.style, { width:lw+'px', height:it.size+'px', transform:`translate(${a}px,${p}px)` }); }); });
  }
  else if (cfg.mode === 'wheel') {
    const cx = 540, cy = 2010, rings = [{ R:1290, w:250, sp:5.5 }, { R:940, w:226, sp:-7.5 }, { R:610, w:196, sp:9.5 }]; let i = 0;
    rings.forEach(r => { r.n = Math.floor(2*Math.PI*r.R/(r.w+26)); r.items = [...Array(r.n)].map((_,k) => { const w = DW[i % N]; i++; return { el:mk((i-1) % N), ar:w[1], k }; }); });
    place = t => rings.forEach(r => { const rot = ADV(t, r.sp, r.sp*1.6);
      r.items.forEach(it => { let a = ((it.k*360/r.n + rot) % 360 + 360) % 360; if (a > 180) a -= 360;
        const vis = Math.abs(a) < 62; it.el.style.display = vis ? 'block' : 'none'; if (!vis) return;
        const rad = a*Math.PI/180, h = Math.min(r.w/it.ar, r.w*1.42), x = cx + r.R*Math.sin(rad), y = cy - r.R*Math.cos(rad);
        Object.assign(it.el.style, { width:r.w+'px', height:h+'px', transform:`translate(${x-r.w/2}px,${y-h/2}px) rotate(${a}deg)` }); }); });
  }
  else if (cfg.mode === 'mosaic') {
    const cols = 4, rows = 7, gap = 14, tw = (1080-gap*5)/4, th = (1920-gap*8)/7, Q = 5, tiles = []; let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (r === 3) continue;                         // row 4 is the text card
      const box = document.createElement('div'); box.className = 'mt'; Object.assign(box.style, { width:tw+'px', height:th+'px', transform:`translate(${gap+c*(tw+gap)}px,${gap+r*(th+gap)}px)` }); wall.appendChild(box);
      const imgs = [...Array(Q)].map(() => { const im = new Image(); im.src = '../../shared/works_s/' + DW[(i*17 + 5) % N][0] + '.jpg'; i++; box.appendChild(im); return im; }); tiles.push({ r, c, imgs }); }
    const W0 = .55, WP = cfg.period || 1.0;
    for (let w = 0; w < 30; w++) sfx(W0 + w*WP, 'ui_tick', .22);
    place = t => tiles.forEach(tl => { const x = (t - W0 - (tl.r+tl.c)*.045)/WP, k = Math.max(0, Math.floor(x) + 1), f = Math.min(1, Math.max(0, (x - Math.floor(x))*WP/.34));
      const e = x < 0 ? 1 : 1 - Math.pow(1-f, 3), cur = k % Q, prev = (k + Q - 1) % Q;
      tl.imgs.forEach((im,j) => { if (j === cur) { im.style.display = 'block'; im.style.transform = `translateY(${(1-e)*100}%)`; }
        else if (j === prev && e < 1) { im.style.display = 'block'; im.style.transform = `translateY(${-e*100}%)`; } else im.style.display = 'none'; }); });
  }
  else if (cfg.mode === 'zoom') {
    const cols = 11, rows = 17, tw = 240, th = 300, gap = 16, items = [], cc = 5, cr = 8; let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const hero = r === cr && c === cc, idx = hero ? cfg.hero || 6 : (i*23 + 3) % N; i++;
      const el = mk(idx, hero); Object.assign(el.style, { width:tw+'px', height:th+'px', transform:`translate(${(c-cc)*(tw+gap)-tw/2}px,${(r-cr)*(th+gap)-th/2}px)` }); items.push(el); }
    const KF = [[0,6.5],[.5,5.2],[1.9,2.1],[4.6,1.02],[9.6,.74],[15,.58],[20,.47],[23,.43],[30,.4]];
    place = t => { let k = 0; while (k < KF.length-2 && t > KF[k+1][0]) k++; const [t0,s0] = KF[k], [t1,s1] = KF[k+1], u = Math.min(1, Math.max(0, (t-t0)/(t1-t0))), e = u*u*(3-2*u);
      const s = Math.exp(Math.log(s0) + (Math.log(s1)-Math.log(s0))*e), dx = 40*Math.sin(t*.21)*(1-Math.min(1,s/3)), dy = -26*t*(1-Math.min(1,s/2.2));
      wall.style.transform = `translate(${540+dx*s}px,${960+dy*s}px) scale(${s})`; };
    wall.style.transformOrigin = '0 0';
  }

  /* ---------- text box + lines ---------- */
  const T = Object.assign({ x:540, y:930, w:940, h:230, r:34, bg:'#FFFFFF', fg:C.ink, size:76, o:1, bars:false }, cfg.text || {});
  const tb = document.createElement('div'); tb.id = 'tb'; stage.appendChild(tb);
  const TB = { x:T.x, y:T.y, w:T.w, h:T.h, o:0, s:.9 };
  const col = k => k === 't' ? C.teal : k === 'p' ? (T.accent || C.purple) : k === 'm' ? (T.mute || C.mute) : T.fg;
  const LN = LINESRC.map(words => ({ words:words.map(([txt,k]) => { const d = document.createElement('div'); d.className = 'wd'; d.textContent = txt; d.style.cssText += `font-size:${T.size}px;font-weight:800;color:${col(k)}`; stage.appendChild(d); return { d, a:0, dy:0, bl:0 }; }) }));
  const ticks = [...Array(12)].map(() => { const d = document.createElement('div'); d.className = 'tk'; stage.appendChild(d); return { d, a:0, c:0, p:0 }; });
  const mixc = (a,b,p) => { const A = a.match(/\w\w/g).map(h => parseInt(h,16)), B = b.match(/\w\w/g).map(h => parseInt(h,16)); return `rgb(${A.map((v,i) => Math.round(v+(B[i]-v)*p)).join(',')})`; };
  /* ---------- offer ---------- */
  const O = Object.assign({ x:540, y:960, w:920, h:940, bg:'#FFFFFF' }, cfg.offer || {});
  const oc = document.createElement('div'); oc.id = 'oc'; oc.innerHTML = `<div id="chip"><img src="../../shared/brand/logo-white.png"></div><div id="cta"></div><div id="strike"></div>`; stage.appendChild(oc);
  const OC = { o:0, s:.86, chip:0, cta:0, ctaw:40, strike:0, fl:0 };
  const oline = (words, size, cy, o={}) => ({ cy, size, words:words.map(([txt,k,sz]) => { const d = document.createElement('div'); d.className = 'wd'; d.textContent = txt; d.style.cssText += `font-size:${sz||size}px;font-weight:${o.w||800};color:${k === 'w' ? '#fff' : k === 't' ? C.teal : k === 'p' ? C.purple : k === 'm' ? C.mute : C.ink};z-index:7`; stage.appendChild(d); return { d, a:0, dy:0, bl:0 }; }) });
  const OL = { brand:oline([['معسكر'],['المصمم'],['المحترف'],['PRIME']], 40, -250, { w:700 }), label:oline([['عروض','p'],['البلاك','p'],['فرايدي','p']], 58, -150, { w:700 }),
    old:oline([['من','m',40],['٢٦٦٠','m']], 60, -52, { w:700 }), neu:oline([['إلى','m',44],['١٣٩٦'],['ريال',null,48]], 164, 72), days:oline([['لمدة'],['يومين','t'],['فقط']], 50, 196, { w:700 }), cta:oline([['سجل','w'],['الآن','w']], 56, 322) };
  const allLines = [...LN, ...Object.values(OL)];
  function measure(){ allLines.forEach(L => { const sz = L.size || T.size, gap = sz*.27; let x = 0, base = 0; L.words.forEach(w => { w.w = w.d.offsetWidth; w.h = w.d.offsetHeight; w.off = x; x += w.w + gap; base = Math.max(base, w.h); }); L.total = x - gap; L.words.forEach(w => w.by = (base-w.h)*.42);
    if (!L.size && L.total > T.w - 90) { L.sc = (T.w - 90)/L.total; } }); }
  function placeLine(L, cx, cy, vis){ const sc = L.sc || 1, X = cx + L.total*sc/2; L.words.forEach(w => { w.d.style.opacity = w.a*vis; if (w.a*vis <= 0) return;
    w.d.style.transform = `translate(${X - (w.off + w.w)*sc - (1-sc)*0}px,${cy - w.h/2 + w.by + w.dy}px) scale(${sc})`; w.d.style.transformOrigin = '100% 50%'; w.d.style.filter = w.bl > .05 ? `blur(${w.bl}px)` : 'none'; }); }
  function render(t){
    place(t);
    Object.assign(tb.style, { opacity:TB.o*T.o, width:TB.w+'px', height:TB.h+'px', borderRadius:T.r+'px', background:T.bg, transform:`translate(${TB.x-TB.w/2}px,${TB.y-TB.h/2}px) scale(${TB.s})` });
    const ty = TB.y - (ticks[0].a > .01 ? 22 : 0);
    LN.forEach(L => placeLine(L, TB.x, ty, 1));
    const tkw = 44, tkg = 10, tot = 12*tkw + 11*tkg + 2*12;
    ticks.forEach((k,i) => { const xr = TB.x + tot/2 - i*(tkw+tkg) - Math.floor(i/4)*12, w = tkw*k.a; Object.assign(k.d.style, { opacity:k.a > .01 ? 1 : 0, width:w+'px', transform:`translate(${xr-w}px,${TB.y+T.size*.62}px)`, background:i < 2 ? mixc('D6CCE9','00B4AA',k.c) : mixc('D6CCE9','6B3FA0',k.p) }); });
    // offer
    Object.assign(oc.style, { opacity:OC.o, width:O.w+'px', height:O.h+'px', background:O.bg, transform:`translate(${O.x-O.w/2}px,${O.y-O.h/2}px) scale(${OC.s})` });
    Object.assign(oc.querySelector('#chip').style, { opacity:OC.chip, transform:`translate(${O.w/2-98}px,${O.h/2-410}px)` });
    const cw = OC.ctaw; Object.assign(oc.querySelector('#cta').style, { opacity:OC.cta, width:cw+'px', transform:`translate(${O.w/2-cw/2}px,${O.h/2+322-58}px)`, filter:`brightness(${1+OC.fl})` });
    Object.values(OL).forEach(L => placeLine(L, O.x, O.y + L.cy, 1));
    const ow = OL.old.words[1], oX = O.x + OL.old.total/2 - ow.off, len = (ow.w+18)*OC.strike; Object.assign(oc.querySelector('#strike').style, { width:len+'px', transform:`translate(${oX+9-len-(O.x-O.w/2)}px,${O.h/2-52+3}px)` });
  }
  /* ---------- timeline ---------- */
  const tl = gsap.timeline({ paused:true });
  const wIn = (w,t,d=.36) => tl.fromTo(w, { a:0, dy:20, bl:10 }, { a:1, dy:0, bl:0, duration:d, ease:EZ.out, immediateRender:false }, t);
  const wOut = (w,t) => tl.to(w, { a:0, dy:-14, bl:8, duration:.2, ease:EZ.inn }, t);
  tl.to(TB, { o:1, s:1, duration:.4, ease:EZ.settle }, .2);
  LN.forEach((L,i) => { L.words.forEach((w,j) => wIn(w, V.s[i][j])); L.words.forEach((w,j) => wOut(w, V.out[i] + j*.015)); });
  ticks.forEach((k,i) => { tl.to(k, { a:1, duration:.24, ease:EZ.out }, V.s[2][0] + .1 + i*.03); tl.to(k, { a:0, duration:.2, ease:EZ.inn }, V.out[6] + (11-i)*.012); });
  [0,1].forEach(i => tl.to(ticks[i], { c:1, duration:.3 }, V.s[2][2] + .2 + i*.08));
  ticks.forEach((k,i) => { if (i > 1) tl.to(k, { p:1, duration:.2, ease:'none' }, V.s[4][0] + (i-2)*.05); });
  const F = V.offer;
  tl.to(TB, { o:0, s:.92, duration:.25, ease:EZ.inn }, F.card - .15);
  tl.to(OC, { o:1, s:1, duration:.5, ease:EZ.settle }, F.card); sfx(F.card,'soft_thump',.8);
  tl.to(OC, { chip:1, duration:.3 }, F.brand); OL.brand.words.forEach((w,j) => wIn(w, F.brand + .06 + j*.07));
  OL.old.words.forEach((w,j) => wIn(w, F.old + j*.05)); sfx(F.old,'ui_tick',.5);
  OL.label.words.forEach((w,j) => wIn(w, F.label[j], .3));
  tl.to(OC, { strike:1, duration:.3, ease:EZ.out }, F.neu); OL.neu.words.forEach((w,j) => wIn(w, F.neu + .06 + j*.08, .42)); sfx(F.neu,'soft_thump',.9); sfx(F.neu+.04,'glass_bell',.3);
  OL.days.words.forEach((w,j) => wIn(w, F.days + j*.07, .3));
  tl.to(OC, { cta:1, duration:.1 }, F.cta); tl.to(OC, { ctaw:440, duration:.5, ease:EZ.settle }, F.cta); OL.cta.words.forEach((w,j) => wIn(w, F.cta + .14 + j*.16, .3)); sfx(F.cta,'ui_tick',1);
  [27,28.2,29.4].forEach(t => { tl.to(OC, { fl:.35, duration:.12 }, t); tl.to(OC, { fl:0, duration:.45 }, t+.12); });
  tl.to({}, { duration:.01 }, 29.99);
  sfx(.02,'soft_swish',.8);
  window.__seek = t => { const tt = Math.max(0, Math.min(t, 30)); tl.time(tt, false); render(tt); };
  const imgs = [...document.querySelectorAll('img')];
  Promise.all([document.fonts.load('800 76px Cairo'), document.fonts.load('700 40px Cairo'), document.fonts.ready, ...imgs.map(im => im.decode ? im.decode().catch(()=>{}) : Promise.resolve())]).then(() => { measure(); window.__seek(0); window.__ready = true; });
};
})();
