/* One expanded complex visual shared by the catalog and legacy detail modal. */
(() => {
 'use strict';
 function el(tag,cls='',str=''){
  const node=document.createElement(tag);node.className=cls;if(str)node.textContent=str;return node;
 }
 const safeImage=src=>typeof src==='string'&&(
  /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(src)||
  /^assets\/[a-z\d][a-z\d_./-]*\.(?:png|jpe?g|webp|gif|svg)$/i.test(src)&&!src.includes('..')
 );
 const frameImages=e=>{
  const frames=typeof fujiGuide==='function'?fujiGuide(e)?.[2]:[];
  return Array.isArray(frames)?frames.map(frame=>frame?.[1]):[];
 };
 function thumb(e){
  if(!e)return '';
  const srcs=[
   typeof du24Poster==='function'?du24Poster(e):'',
   e.poster,
   ...frameImages(e),
   ...(Array.isArray(e.media)?e.media.filter(m=>m?.type==='image').map(m=>m.data):[])
  ];
  return srcs.find(safeImage)||'';
 }
 function amount(x){
  const n=x.feet?x.feet+' ft':x.meters?x.meters+' м':x.seconds?x.seconds+' с':x.time?x.time+' с':x.maxReps?'по факту':x.reps?x.reps+' повт.':'';
  return [n,x.side==='L'?'левая':x.side==='R'?'правая':''].filter(Boolean).join(' · ');
 }
 function unique(rows){
  const used=new Set();
  return rows.filter(x=>{
   if(!x)return false;
   const key=x.exId||x.name;if(!key||used.has(key))return false;
   used.add(key);return true;
  });
 }
 function summary(rows){
  const items=unique(rows), read=x=>exercises.find(e=>e.id===x.exId);
  if(!items.length)return null;
  const section=el('section','du-complex-snapshot');
  const title=el('h3','','Упражнения комплекса');
  section.append(title);
  const grid=el('ol','du-complex-tiles');
  const shown=items.slice(0,3);grid.dataset.count=String(shown.length);
  shown.forEach((x,i)=>{
   const exercise=read(x), label=x.name||exercise?.name||'Упражнение', src=thumb(exercise);
   const item=el('li','du-complex-tile'), mark=el('span','du-complex-num',String(i+1).padStart(2,'0'));
   mark.setAttribute('aria-hidden','true');
   if(src){
    const pic=el('img');pic.alt='';pic.decoding='async';pic.src=src;
    pic.addEventListener('error',()=>pic.remove(),{once:true});
    item.append(pic);
   }
   const copy=el('div','du-complex-copy');
   copy.append(mark,el('b','',label));
   const dose=amount(x);if(dose)copy.append(el('small','',dose));
   item.append(copy);grid.append(item);
  });
  section.append(grid);
  if(items.length>shown.length)section.append(el('p','note','Ещё '+(items.length-shown.length)+' · все упражнения ниже'));
  return section;
 }
 function render(host,rows,art,notes=[]){
  host.replaceChildren();
  const fallback=()=>{const strip=summary(rows);if(strip)host.append(strip);};
  if(!safeImage(art?.src)){fallback();return;}
  const figure=el('figure','du-complex-hero'), link=el('a'), pic=el('img');
  link.href=art.src;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Открыть изображение в полном размере (новая вкладка)');
  pic.alt=art.alt||'Иллюстрация комплекса';pic.decoding='async';
  const [width,height]=art.size||[];if(width&&height){pic.width=width;pic.height=height;}
  pic.src=art.src;
  pic.addEventListener('error',()=>{if(figure.parentElement===host){figure.remove();fallback();}},{once:true});
  link.append(pic);figure.append(link);
  for(const note of notes)figure.append(el('figcaption','note',note));
  host.append(figure);
 }
 function native(id){
  const title=document.getElementById('fujiDetailTitle'), body=document.getElementById('fujiDetailList');
  if(!title||!body)return;
  let host=document.getElementById('duNativeComplexVisual');
  if(!host){host=el('div','du-complex-visual');host.id='duNativeComplexVisual';title.after(host);}
  const c=complexes.find(x=>x.id===id);
  if(!c||!body.childElementCount){host.replaceChildren();return;}
  const art=id==='fuji_cindy'?{src:'assets/complex-covers/complex_cindy.webp',alt:'Синди: подтягивания, отжимания и приседания',size:[560,560]}:null;
  render(host,c.exercises||[],art);
  if(host.childElementCount){
   const oldHead=body.querySelector('.du-line-header');
   oldHead?.querySelectorAll('img,small,h4').forEach(node=>node.remove());
   oldHead?.classList.add('du-complex-legacy-meta');
  }
  const modal=title.closest('.modal');
  if(modal)modal.scrollTop=0;
  const overlay=modal?.closest('.modal-overlay');
  if(overlay)overlay.scrollTop=0;
 }
 window.duComplexVisual=Object.freeze({render,native});
})();
