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
 // Built-in legacy previews. The old dv2382 generic glyphs are deliberately excluded.
 const legacyThumbs=new Set([2, 6, 13, 15, 23, 30, 33, 34, 36, 39, 43, 45, 54, 62, 65, 87, 88, 94, 96, 98, 100, 102, 103, 105, 106, 107, 109, 110]);
 // These legacy IDs denote the same movement/equipment as the established technique sheets.
 const legacyExact=Object.freeze({
  '001':'assets/davinci-night/cindy-squat-redline.webp',
  '029':'assets/exercise-posters/mwmljs6629zha.svg',
  '052':'assets/front-lever/ring_row_redline.png',
  '069':'assets/davinci-night/catalog-kb-floor-press-redline.webp',
  '095':'assets/exercise-posters/ducat_ex_double_under.svg'
 });
 function thumb(e){
  if(!e)return '';
  const n=/^dv2382_ex_(\d{3})$/.exec(e.id)?.[1];
  if(n&&legacyExact[n])return legacyExact[n];
  if(n&&legacyThumbs.has(Number(n)))return 'assets/complex-previews/'+e.id+'.svg';
  const srcs=[
   typeof du24Poster==='function'?du24Poster(e):'',
   e.poster,
   ...frameImages(e),
   ...(Array.isArray(e.media)?e.media.filter(m=>m?.type==='image').map(m=>m.data):[])
  ];
  return srcs.find(safeImage)||'';
 }
 function unique(rows){
  const used=new Set();
  return rows.filter(x=>{
   if(!x)return false;
   const key=x.exId||x.name;if(!key||used.has(key))return false;
   used.add(key);return true;
  });
 }
 function summary(rows,label='Упражнения комплекса'){
  const items=unique(rows), read=x=>exercises.find(e=>e.id===x.exId);
  if(!items.length)return null;
  const section=el('section','du-complex-snapshot');
  const title=el('h3','',label);
  section.append(title);
  const grid=el('ol','du-complex-tiles');
  grid.dataset.count=String(Math.min(items.length,4));
  if(items.length>3){
   grid.tabIndex=0;
   grid.setAttribute('aria-label',label+' · горизонтальная прокрутка');
   const count=el('small','du-complex-count',items.length+' · листай →');
   count.setAttribute('aria-hidden','true');title.append(count);
  }
  items.forEach((x,i)=>{
   const exercise=read(x), label=x.name||exercise?.name||'Упражнение', src=safeImage(x.image)?x.image:thumb(exercise);
   const item=el('li','du-complex-tile'), mark=el('span','du-complex-num',String(i+1).padStart(2,'0'));
   mark.setAttribute('aria-hidden','true');
   if(x.exId)item.dataset.exId=x.exId;
   if(src){
    const pic=el('img');pic.alt='';pic.decoding='async';pic.src=src;
    if(src.startsWith('assets/')&&!src.startsWith('assets/complex-previews/')){
     const link=el('a','du-complex-tile-pic');link.href=src;link.target='_blank';link.rel='noopener noreferrer';
     link.setAttribute('aria-label','Открыть иллюстрацию: '+label+' (новая вкладка)');
     link.append(pic);item.append(link);
     pic.addEventListener('error',()=>link.remove(),{once:true});
    }else{
     item.append(pic);pic.addEventListener('error',()=>pic.remove(),{once:true});
    }
   }
   const copy=el('div','du-complex-copy');
   copy.append(mark,el('b','',label));
   item.append(copy);grid.append(item);
  });
  section.append(grid);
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
  const art=id==='fuji_cindy'?{src:'assets/davinci-night/cindy-complex-redline.webp',alt:'Синди: подтягивания, отжимания и приседания',size:[960,1460]}:null;
  render(host,c.exercises||[],art);
  if(host.childElementCount){
   const oldHead=body.querySelector('.du-line-header');
   oldHead?.querySelectorAll('img,small,h4').forEach(node=>node.remove());
   oldHead?.classList.add('du-complex-legacy-meta');
   // The top strip already supplies these exact legacy illustrations; avoid stale
   // “unavailable” placeholders in the older technical rows below it.
   [...body.querySelectorAll('.du-line-ex')].forEach((row,i)=>{
    const ex=c.exercises?.[i];
    if(/^dv2382_ex_/.test(ex?.exId||'')&&thumb(exercises.find(e=>e.id===ex.exId)))
     row.querySelector('.du-line-missing')?.closest('.du-line-art')?.remove();
   });
  }
  const modal=title.closest('.modal');
  if(modal)modal.scrollTop=0;
  const overlay=modal?.closest('.modal-overlay');
  if(overlay)overlay.scrollTop=0;
 }
 function frontStages(tree,stages){
  [...tree.querySelectorAll('.du-fl-stage-content')].forEach((body,i)=>{
   const stage=stages[i], strip=stage&&summary(stage.exercises,'Движения ступени');
   if(strip){const visual=el('div','du-complex-visual');visual.append(strip);body.prepend(visual);}
  });
 }
 window.duComplexVisual=Object.freeze({render,native,frontStages});
 const overview=document.getElementById('duFrontComplexVisual');
 if(overview)render(overview,[],{src:'assets/front-lever/front_lever_progression.webp',alt:'Передний вис: схема пяти ступеней и упражнения на каждой ступени',size:[1200,1200]});
})();
