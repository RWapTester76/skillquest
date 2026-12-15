(() => {
 'use strict';
 const key='du.posterFrames.v1';
 // Hand-checked against the exact art file, not guessed from poster order.
 const neck={src:'assets/redline-atlas/neck.webp',x:.734,y:.484,z:1.69};
 const press={src:'assets/redline-atlas/press.webp',x:.746,y:.487,z:1.69};
 const jump={src:'assets/davinci-catalog/double_under-redline.webp',x:.73,y:.462,z:1.94};
 const defaults={mwmljs6690x8l:neck,mwmljs66n44eq:press,bone_ex_8:press,ducat_ex_double_under:jump};
 let data;try{data=JSON.parse(localStorage.getItem(key))||{}}catch{data={}}
 if(!data||typeof data!=='object'||Array.isArray(data))data={};
 const el=(tag,cls,label)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a};
 const button=(label)=>{const b=el('button','btn',label);b.type='button';return b};
 function art(id){return (typeof exercises!=='undefined'&&exercises.find(e=>e.id===id))||null;}
 function poster(id){const e=art(id);return e?du24Poster(e):'';}
 function setting(id,src){
  const u=Object.hasOwn(data,id)?data[id]:defaults[id];
  return u?.src===src&&[u.x,u.y,u.z].every(Number.isFinite)&&u.z>=1&&u.z<=8?u:null;
 }
 const list=document.getElementById('exList');
 if(!list||typeof fujiGuideHtml!=='function'||typeof openFujiFrame!=='function')return;
 function apply(){
  for(const row of list.querySelectorAll('.ex-card')){
   const id=row.getAttribute('onclick')?.match(/^du17View\('([^']+)'\)$/)?.[1];
   if(!id||(!Object.hasOwn(data,id)&&!Object.hasOwn(defaults,id)))continue;const src=poster(id),u=setting(id,src),thumb=row.querySelector('.ex-thumb');
   if(!thumb)continue;
   const old=thumb.querySelector('.du-pf-crop');
   if(!u){old?.remove();thumb.classList.remove('du-pf-has-crop');continue;}
   if(old?.dataset.sig===JSON.stringify(u))continue;
   old?.remove();
   const crop=el('span','du-pf-crop'), im=el('img');crop.dataset.sig=JSON.stringify(u);im.alt='';im.decoding='async';im.loading='eager';
   im.addEventListener('load',()=>{
    if(!crop.isConnected)return;
    const min=Math.min(im.naturalWidth,im.naturalHeight)/u.z;
    im.style.setProperty('--pf-w',im.naturalWidth/min*100+'%');im.style.setProperty('--pf-x',-u.x*100+'%');im.style.setProperty('--pf-y',-u.y*100+'%');
    crop.classList.add('is-ready');thumb.classList.add('du-pf-has-crop');
   },{once:true});
   im.addEventListener('error',()=>{crop.remove();thumb.classList.remove('du-pf-has-crop')},{once:true});
   crop.append(im);thumb.append(crop);im.src=src;
  }
 }
 new MutationObserver(rs=>{if(rs.some(r=>r.target===list))apply()}).observe(list,{childList:true});
 apply();
 const guide=fujiGuideHtml;
 fujiGuideHtml=function(e,...args){
  const html=guide.call(this,e,...args);
  if(!e?.id||!html.includes('class="du24-poster"'))return html;
  const id=escapeHtml(e.id);
  return html.replace(/<button class="du24-poster"[^]*?<\/button>/,markup=>
   markup.replace('class="du24-poster"', 'class="du24-poster" data-poster-item="'+id+'"')+
   '<button type="button" class="btn du-pf-direct" data-pf-direct="'+id+'">Кадр для карточки</button>');
 };
 document.getElementById('m-du17-view')?.addEventListener('click',e=>{
  const direct=e.target.closest('[data-pf-direct]');if(!direct)return;
  const id=direct.dataset.pfDirect,src=poster(id);
  if(src)editor(id,src);
 });
 const existing=openFujiFrame;
 openFujiFrame=function(b,...args){
  const result=existing.call(this,b,...args);
  const id=b.dataset.posterItem, src=id&&poster(id);
  const anchor=document.querySelector('#mediaViewer .du-poster-actions');
  if(src&&anchor&&!anchor.querySelector('.du-pf-edit')){
   const edit=button('Кадр для карточки');edit.classList.add('du-pf-edit');anchor.append(edit);
   edit.addEventListener('click',()=>editor(id,src));
  }
  return result;
 };
 function editor(id,src){
  if(document.querySelector('.du-pf-dialog'))return;
  const dialog=el('dialog','du-pf-dialog'), h=el('h3','','Кадр для карточки'); h.id='du-pf-title';
  dialog.setAttribute('aria-labelledby',h.id);
  const desc=el('p','','Коснись конечной позы или сдвинь рамку. Масштаб меняет только карточку, не плакат.');
  const stage=el('div','du-pf-stage');stage.tabIndex=0;stage.setAttribute('aria-label','Положение кадра. Для смещения используй стрелки.');
  const img=el('img');img.alt='Полный плакат упражнения';img.draggable=false;
  const select=el('div','du-pf-selection');select.setAttribute('aria-hidden','true');stage.append(img,select);
  const sample=el('div','du-pf-sample');sample.setAttribute('aria-hidden','true');const preview=el('img');preview.alt='';sample.append(preview);
  const controls=el('div','du-pf-scale'), minus=button('−'), plus=button('+'), slider=el('input');
  minus.setAttribute('aria-label','Отдалить');plus.setAttribute('aria-label','Приблизить');
  slider.type='range';slider.min=1;slider.max=8;slider.step=.05;slider.setAttribute('aria-label','Масштаб кадра');controls.append(minus,slider,plus);
  const actions=el('div','du-pf-actions'), save=button('Сохранить кадр'), whole=button('Весь плакат'), cancel=button('Закрыть');
  actions.append(save,whole,cancel);const notice=el('p','du-pf-notice');notice.setAttribute('role','status');
  dialog.append(h,desc,stage,el('div','du-pf-preview-label','На карточке'),sample,controls,notice,actions);
  const first=setting(id,src)||{x:.5,y:.5,z:1.6};let {x,y,z}=first;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function paint(){
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;
   const s=Math.min(w,h)/z,hx=s/w/2,hy=s/h/2;
   x=clamp(x,hx,1-hx);y=clamp(y,hy,1-hy);
   select.style.left=(x-hx)*100+'%';select.style.top=(y-hy)*100+'%';select.style.width=hx*200+'%';select.style.height=hy*200+'%';
   preview.style.setProperty('--pf-w',w/s*100+'%');preview.style.setProperty('--pf-x',-x*100+'%');preview.style.setProperty('--pf-y',-y*100+'%');
   slider.value=z;slider.setAttribute('aria-valuetext',Math.round(z*100)+'%');minus.disabled=z<=1;plus.disabled=z>=8;
  }
  function scale(n){z=clamp(n,1,8);paint();}
  minus.onclick=()=>scale(z-.25);plus.onclick=()=>scale(z+.25);slider.oninput=()=>scale(+slider.value);
  const aim=e=>{const r=img.getBoundingClientRect();if(!r.width)return;x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;paint()};
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);aim(e)};
  stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))aim(e)};
  stage.onkeydown=e=>{
   const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
   if(dx||dy){e.preventDefault();x+=dx*.02;y+=dy*.02;paint()}
  };
  function commit(value){
   const next={...data,[id]:value};
   try{localStorage.setItem(key,JSON.stringify(next));data=next;}
   catch{notice.textContent='Не удалось сохранить кадр. Прежний вид не изменился.';return;}
   apply();dialog.close();
  }
  save.disabled=true;img.onload=()=>{save.disabled=false;paint()};img.onerror=()=>{notice.textContent='Плакат не загрузился.'};
  save.onclick=()=>commit({src,x,y,z});whole.onclick=()=>commit(null);cancel.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();preview.src=img.src=src;
 }
})();
