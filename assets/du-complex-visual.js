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
 const BUILT_INS=Object.freeze({"bone_c_0":{"src":"assets/davinci-legacy-complexes/bone-c-0.webp","alt":"Крепкий скелет · Ноги и позвоночник: порядок упражнений и нагрузка","size":[960,1146],"title":"Крепкий скелет · Ноги и позвоночник","signature":[["bone_ex_0","3 подх. · 5 повт. · отдых 90 сек"],["bone_ex_1","3 подх. · 8 повт. · отдых 120 сек"],["bone_ex_2","3 подх. · 8 повт. · отдых 120 сек"],["bone_ex_3","2 подх. · 12 повт. · отдых 60 сек"],["bone_ex_4","2 подх. · 30 сек · отдых 60 сек"]]},"bone_c_1":{"src":"assets/davinci-legacy-complexes/bone-c-1.webp","alt":"Крепкий скелет · Верх тела: порядок упражнений и нагрузка","size":[960,1146],"title":"Крепкий скелет · Верх тела","signature":[["bone_ex_5","3 подх. · 6 повт. · отдых 120 сек"],["bone_ex_6","3 подх. · 8 повт. · отдых 90 сек"],["bone_ex_7","2 подх. · 10 повт. · отдых 90 сек"],["bone_ex_8","3 подх. · 8 повт. · отдых 90 сек"],["bone_ex_9","2 подх. · 30 сек · отдых 60 сек"]]},"bone_c_2":{"src":"assets/davinci-legacy-complexes/bone-c-2.webp","alt":"Крепкий скелет · Разнонаправленные прыжки: порядок упражнений и нагрузка","size":[960,1020],"title":"Крепкий скелет · Разнонаправленные прыжки","signature":[["bone_ex_10","2 подх. · 5 повт. · отдых 90 сек"],["bone_ex_11","2 подх. · 5 повт. · отдых 90 сек"],["bone_ex_13","3 подх. · 30 сек · отдых 45 сек"],["bone_ex_14","2 подх. · 15 сек · отдых 60 сек"]]},"bone_c_3":{"src":"assets/davinci-legacy-complexes/bone-c-3.webp","alt":"Крепкий скелет · Силовая всего тела: порядок упражнений и нагрузка","size":[960,1146],"title":"Крепкий скелет · Силовая всего тела","signature":[["bone_ex_15","3 подх. · 8 повт. · отдых 90 сек"],["bone_ex_16","3 подх. · 10 повт. · отдых 90 сек"],["bone_ex_17","3 подх. · 10 повт. · отдых 90 сек"],["bone_ex_18","3 подх. · 10 повт. · отдых 90 сек"],["bone_ex_4","2 подх. · 30 сек · отдых 60 сек"]]},"bone_c_4":{"src":"assets/davinci-legacy-complexes/bone-c-4.webp","alt":"Крепкий скелет · Прыжки и баланс: порядок упражнений и нагрузка","size":[960,1146],"title":"Крепкий скелет · Прыжки и баланс","signature":[["bone_ex_0","3 подх. · 5 повт. · отдых 90 сек"],["bone_ex_10","2 подх. · 5 повт. · отдых 90 сек"],["bone_ex_14","2 подх. · 15 сек · отдых 60 сек"],["bone_ex_19","1 подх. · 300 сек"],["bone_ex_13","2 подх. · 30 сек · отдых 45 сек"]]},"fuji_rope_complex":{"src":"assets/davinci-legacy-complexes/fuji-rope-complex.webp","alt":"Скакалка · 5 раундов 95/60: порядок упражнений и нагрузка","size":[960,700],"title":"Скакалка · 5 раундов 95/60","signature":[["fuji_rope_95","5 подх. · 95 сек · отдых 60 сек"]]},"fuji_bronson_draft":{"src":"assets/davinci-legacy-complexes/fuji-bronson-draft.webp","alt":"Bronson Set · ручные круги: порядок упражнений и нагрузка","size":[960,1398],"title":"Bronson Set · ручные круги","signature":[["fuji_bronson_0","1 подх."],["fuji_bronson_2","1 подх."],["du_bronson_goblet_rdl","1 подх."],["fuji_bronson_6","1 подх."],["fuji_bronson_1","1 подх."],["du_bronson_press_forward","1 подх."],["fuji_bronson_3","1 подх."]]},"dv2382_comp_01":{"src":"assets/davinci-legacy-complexes/dv2382-comp-01.webp","alt":"База дома · Всё тело: порядок упражнений и нагрузка","size":[960,1146],"title":"База дома · Всё тело","signature":[["dv2382_ex_001","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_023","3 подх. · 8 повт. · отдых 75 сек"],["mwmljs66xyawv","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_034","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_029","3 подх. · 40 сек · отдых 75 сек"]]},"dv2382_comp_02":{"src":"assets/davinci-legacy-complexes/dv2382-comp-02.webp","alt":"Сила · Турник и кольца: порядок упражнений и нагрузка","size":[960,1020],"title":"Сила · Турник и кольца","signature":[["dv2382_ex_045","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_052","3 подх. · 8 повт. · отдых 75 сек"],["bone_ex_7","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_054","3 подх. · 40 сек · отдых 75 сек"]]},"dv2382_comp_03":{"src":"assets/davinci-legacy-complexes/dv2382-comp-03.webp","alt":"Гири · Силовая база: порядок упражнений и нагрузка","size":[960,1020],"title":"Гири · Силовая база","signature":[["du100_goblet_squat","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_065","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_062","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_069","3 подх. · 8 повт. · отдых 75 сек"]]},"dv2382_comp_04":{"src":"assets/davinci-legacy-complexes/dv2382-comp-04.webp","alt":"Кардио · 15 минут: порядок упражнений и нагрузка","size":[960,1020],"title":"Кардио · 15 минут","signature":[["dv2382_ex_088","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_087","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_039","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_098","2 подх. · 8 повт. · отдых 40 сек"]]},"dv2382_comp_05":{"src":"assets/davinci-legacy-complexes/dv2382-comp-05.webp","alt":"Мобильность · 12 минут: порядок упражнений и нагрузка","size":[960,1020],"title":"Мобильность · 12 минут","signature":[["dv2382_ex_110","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_109","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_105","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_103","2 подх. · 40 сек · отдых 40 сек"]]},"dv2382_comp_06":{"src":"assets/davinci-legacy-complexes/dv2382-comp-06.webp","alt":"Баланс · Координация: порядок упражнений и нагрузка","size":[960,1020],"title":"Баланс · Координация","signature":[["bone_ex_13","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_100","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_033","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_034","3 подх. · 40 сек · отдых 75 сек"]]},"dv2382_comp_07":{"src":"assets/davinci-legacy-complexes/dv2382-comp-07.webp","alt":"Скакалка · Техника: порядок упражнений и нагрузка","size":[960,894],"title":"Скакалка · Техника","signature":[["dv2382_ex_094","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_096","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_095","3 подх. · 40 сек · отдых 75 сек"]]},"dv2382_comp_08":{"src":"assets/davinci-legacy-complexes/dv2382-comp-08.webp","alt":"Сила · Ноги: порядок упражнений и нагрузка","size":[960,1020],"title":"Сила · Ноги","signature":[["dv2382_ex_002","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_006","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_015","3 подх. · 8 повт. · отдых 75 сек"],["dv2382_ex_013","3 подх. · 8 повт. · отдых 75 сек"]]},"dv2382_comp_09":{"src":"assets/davinci-legacy-complexes/dv2382-comp-09.webp","alt":"Кор · Стабилизация: порядок упражнений и нагрузка","size":[960,1020],"title":"Кор · Стабилизация","signature":[["dv2382_ex_033","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_030","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_043","3 подх. · 40 сек · отдых 75 сек"],["dv2382_ex_036","3 подх. · 8 повт. · отдых 75 сек"]]},"dv2382_comp_10":{"src":"assets/davinci-legacy-complexes/dv2382-comp-10.webp","alt":"Лёгкая активность · Восстановление: порядок упражнений и нагрузка","size":[960,1020],"title":"Лёгкая активность · Восстановление","signature":[["dv2382_ex_107","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_110","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_106","2 подх. · 40 сек · отдых 40 сек"],["dv2382_ex_102","2 подх. · 40 сек · отдых 40 сек"]]},"du_fl_session_a":{"src":"assets/davinci-legacy-complexes/du-fl-session-a.webp","alt":"Передний вис · A — база и контроль: порядок упражнений и нагрузка","size":[960,1272],"title":"Передний вис · A — база и контроль","signature":[["du_fl_active_hang","3 подх. · 20 сек · отдых 60 сек"],["du_fl_scapular_pull","3 подх. · 6 повт. · отдых 75 сек"],["du_fl_hollow_hold","3 подх. · 20 сек · отдых 60 сек"],["du_fl_ring_row","3 подх. · 8 повт. · отдых 90 сек"],["du_fl_tuck_hold","4 подх. · 6 сек · отдых 90 сек"],["du_fl_hanging_leg_raise","2 подх. · 6 повт. · отдых 75 сек"]]},"du_fl_session_b":{"src":"assets/davinci-legacy-complexes/du-fl-session-b.webp","alt":"Передний вис · B — тяга и переходы: порядок упражнений и нагрузка","size":[960,1146],"title":"Передний вис · B — тяга и переходы","signature":[["mwmljs66efro3","3 подх. · 4 повт. · отдых 120 сек"],["du_fl_tuck_row","3 подх. · 4 повт. · отдых 90 сек"],["du_fl_tuck_raise","3 подх. · 3 повт. · отдых 90 сек"],["du_fl_negative","3 подх. · 2 повт. · отдых 120 сек"],["du_fl_hollow_hold","2 подх. · 20 сек · отдых 60 сек"]]}});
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
  const headliner=e.id&&window.duExercisePosters?.[e.id];
  if(headliner&&!headliner.endsWith('.svg'))return headliner;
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
  // The built-in visual is a printed snapshot; a personalized plan keeps its dynamic strip.
  const legacy=BUILT_INS[id];
  const matches=legacy&&c.name===legacy.title&&JSON.stringify(legacy.signature)===JSON.stringify((c.exercises||[]).map(r=>[r.exId,fujiDose(r)]));
  render(host,c.exercises||[],art||(matches?legacy:null));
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
