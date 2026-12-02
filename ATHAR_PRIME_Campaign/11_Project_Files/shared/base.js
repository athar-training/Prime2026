// ATHAR PRIME shared runtime: deterministic seek, preload, small helpers. (technical only — no creative layouts)
window.ATH=(()=>{
  const C={ink:'#3D1A6E',purple:'#6B3FA0',teal:'#00B4AA',lav:'#EDE7F6',mint:'#E0F7F5',bg:'#F4F4F8',white:'#FFFFFF'};
  const hooks=[],pre=[];
  const work=c=>`../../shared/works/${c}.jpg`;
  const dims=c=>window.WORKS[c];
  function img(src){const im=new Image();im.src=src;pre.push(im.decode().catch(e=>console.error('img fail',src)));return im;}
  function el(tag,cls,parent,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;(parent||document.getElementById('stage')).appendChild(e);return e;}
  // work piece: fixed width, natural aspect (never distorted or cropped)
  function piece(code,w,parent,cls){const d=dims(code);const h=Math.round(w*d.h/d.w);const e=el('div','abs piece '+(cls||''),parent);e.style.width=w+'px';e.style.height=h+'px';const im=img(work(code));im.style.width='100%';im.style.height='100%';e.appendChild(im);e._w=w;e._h=h;e.dataset.code=code;return e;}
  // words split helper for Arabic (word level only — letters stay connected)
  function words(str,cls){return str.split(' ').map(w=>`<span class="w ${cls||''}">${w}</span>`).join(' ');}
  function svgShape(g,parent,opt={}){const ns='http://www.w3.org/2000/svg';const s=document.createElementNS(ns,'svg');const[x,y,w,h]=g.vb;s.setAttribute('viewBox',`${x} ${y} ${w} ${h}`);s.setAttribute('class','abs shape');const W=opt.w||w;s.style.width=W+'px';s.style.height=(W*h/w)+'px';s.style.overflow='visible';
    for(const p of g.paths){const e=document.createElementNS(ns,'path');e.setAttribute('d',p.d);let f=p.fill;if(opt.fill&&f!=='#FFFFFF'&&f!=='none')f=opt.fill;if(opt.map&&opt.map[f])f=opt.map[f];if(f==='#FFFFFF'&&opt.hole)f=opt.hole;e.setAttribute('fill',f||'none');if(p.stroke&&p.stroke!=='none'&&p.sw){e.setAttribute('stroke',opt.fill||p.stroke);e.setAttribute('stroke-width',p.sw);}s.appendChild(e);}
    (parent||document.getElementById('stage')).appendChild(s);s._w=W;s._h=W*h/w;return s;}
  function matte(canvas,prefix,count){const frames=[];for(let i=1;i<=count;i++)frames.push(img(`${prefix}${String(i).padStart(4,'0')}.png`));const ctx=canvas.getContext('2d');
    return (p,color)=>{ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,canvas.width,canvas.height);if(p<=0)return;const i=Math.min(count-1,Math.max(0,Math.round(p*(count-1))));ctx.fillStyle=color;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='destination-in';ctx.drawImage(frames[i],0,0,canvas.width,canvas.height);};}
  function start(tl,duration){window.DURATION=duration;gsap.ticker.lagSmoothing(0);tl.pause();
    window.__seek=async t=>{tl.time(Math.min(t,duration-1e-4),true);for(const h of hooks)h(t);await new Promise(r=>requestAnimationFrame(()=>r()));};
    const fonts=[200,400,500,600,700,800,900].map(w=>document.fonts.load(`${w} 40px Cairo`,'أثر ١٢٣ PRIME'));
    Promise.all([document.fonts.ready,...fonts,...pre,...[...document.images].map(i=>i.decode().catch(()=>{}))]).then(async()=>{await window.__seek(0);window.__ready=true;});}
  return {C,hooks,img,el,piece,words,svgShape,matte,start,work,dims};
})();
