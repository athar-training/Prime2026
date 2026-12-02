// concept boards: built from the real style frames, the selected trainee works and the generated assets
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..', '..');
const B = [
 ['01','v01_collage','قصّ ولصق','كولاج قصاصات ورقية: كل شي ينقص ويُلصق باليد','قصّ · لصق · انزلاق ورق · ارتداد خفيف · مقص يقطع',['RT_AI02','FO_AI04','RT_AI08','RT_AI37','FO_PS10','HA_PS05'],'svg/V1_papercut_sheet_recraft.png','Recraft V4 Pro Vector + Kling 2.5 matte'],
 ['02','v02_oneline','خط واحد','خط متصل واحد يرسم الرحلة من أول لقطة لزر التسجيل','رسم مسار · كاميرا ثنائية الأبعاد · تفتّح · طيارة ورقية',['RT_AI33','RT_AI41','FO_PS22','FO_PS11','HA_AI03','IH_PS04'],'svg/V2_oneline_sheet_recraft.png','Recraft V4 Pro Vector'],
 ['03','v03_morph','تحوّل','عالم سائل: القطرة تصير نافذة، والرقم يتحول لرقم','Morph · اندماج · ضغط ومط · تسليم شكل لشكل',['RT_AI06','FO_AI03','RT_PS29','SA_PS03','IH_PS01','HA_AI02'],'video/V3_liquid_matte_frames.png','Kling 2.5 liquid matte'],
 ['04','v04_anatomy','تشريح التصميم','العمل يتحلل بأدوات المصمم: ألوان، شبكة، مقاسات، عدسة','تحديد · قياس · التقاط لون · كتابة بمؤشر · نقر',['RT_AI10','RT_AI05','RT_PS01','RT_PS23','FO_AI06','BS_PS03'],'svg/V4_designtools_sheet_recraft.png','Recraft V4 Pro Vector'],
 ['05','v05_brand','عالم أثر','كل عنصر مبني من هندسة الشعار: المائل والعمود والسهم','مصاريع قطرية · انزلاق على محاور · قفل · منحدر',['RT_AI46','FO_PS14','RT_AI43','RT_AI04','FO_PS12','FO_PS16'],null,'كود مخصص من هندسة الشعار'],
 ['06','v06_editorial','مطبوعة','نظام مجلة: أعمدة وقواعد حبر، صفحات تندفع، سعر كعدّاد','كشف أقنعة · صعود أسطر · دفع صفحات · ختم · عدّاد',['RT_AI16','RT_AI13','FO_AI05','RT_AI17','FO_AI11','RT_AI07'],'svg/V6_editorial_spots_recraft.png','Recraft V4 Pro Vector'],
];
const font = 'file://' + path.join(R, '01_Brand_Assets/Cairo-Web.woff2');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1200 } });
for (const [n, slug, name, idea, motion, works, gen, genNote] of B) {
  const sf = fs.readdirSync(path.join(R, `05_Style_Frames/V${n}_${slug}`)).filter(f => f.endsWith('.png')).sort();
  const pick = [0, 2, 4, 6, 7].map(i => sf[i]);
  const html = `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>@font-face{font-family:Cairo;font-weight:200 1000;src:url('${font}')}*{box-sizing:border-box;margin:0;font-family:Cairo;font-style:normal}body{width:1920px;height:1200px;background:#F4F4F8;color:#3D1A6E;padding:56px;display:grid;grid-template-columns:430px 1fr;gap:40px}
  h1{font-size:92px;font-weight:900;line-height:1.1}h2{font-size:30px;font-weight:700;color:#6B3FA0;margin-top:14px;line-height:1.5}.k{font-size:24px;font-weight:600;margin-top:22px;line-height:1.7}.n{font-size:150px;font-weight:900;color:#00B4AA;line-height:1}
  .pal{display:flex;gap:10px;margin-top:26px}.pal div{width:62px;height:62px}.col{min-width:0;overflow:hidden}.fr{display:flex;gap:14px}.fr img{height:440px;width:auto}.wk{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}.wk img{height:236px;width:auto}.wk img.gen{height:236px;max-width:430px;object-fit:contain;border:3px solid #3D1A6E;background:#fff}
  .lab{font-size:20px;font-weight:700;margin:14px 0 8px}</style></head><body><div><div class="n">${n}</div><h1>${name}</h1><h2>${idea}</h2><div class="k"><b>لغة الحركة:</b><br>${motion}</div><div class="pal">${['#3D1A6E','#6B3FA0','#00B4AA','#EDE7F6','#E0F7F5','#F4F4F8'].map(c => `<div style="background:${c};${c==='#F4F4F8'?'border:2px solid #EDE7F6':''}"></div>`).join('')}</div><div class="k">Cairo — 700 / 800 / 900<br><b>الأصول المولّدة:</b> ${genNote}</div></div>
  <div class="col"><div class="lab">إطارات مفتاحية من التصيير الفعلي</div><div class="fr">${pick.map(f => `<img src="file://${path.join(R, `05_Style_Frames/V${n}_${slug}`, f)}">`).join('')}</div><div class="lab">تطبيقات المتدربين المختارة + الأصول المولّدة (Magnific)</div><div class="wk">${works.map(c => `<img src="file://${path.join(R, '11_Project_Files/shared/works', c + '.jpg')}">`).join('')}${gen ? `<img class="gen" src="file://${path.join(R, '06_Generated_Assets', gen)}">` : ''}</div></div></body></html>`;
  const hp = path.join(R, `04_Moodboards/_board_${n}.html`); fs.writeFileSync(hp, html); await p.goto('file://' + hp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(R, `04_Moodboards/ATHAR_PRIME_${n}_ConceptBoard.jpg`), type: 'jpeg', quality: 90 }); fs.unlinkSync(hp);
}
await b.close(); console.log('boards done');
