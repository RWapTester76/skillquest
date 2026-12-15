/* Redline workout catalog: native library, planner and history integration. */
(() => {
 'use strict';
 const list=window.duCatalogRecords||[], byId=new Map(list.map(p=>[p.id,p]));
 const modes={native:'Ручные круги',rounds:'На круги',forTime:'На время',amrap:'AMRAP',emom:'EMOM',intervals:'Интервалы',strength:'Силовые подходы'};
 const groups=['Гиревые программы и комплексы','Смешанные комплексы','Авторские ДУ','Бонус'];
 const openGroups=new Set([groups[0]]);
 const byEl=id=>document.getElementById(id);
 const clean=s=>String(s||'').toLocaleLowerCase('ru').replace(/ё/g,'е');
 const shortTime=s=>s%60 ? s+' с' : s/60+' мин';
 const native=p=>p.mode==='native';
 const gearIds=new Set(gears.map(x=>x.id));
 const extra=(window.duCatalogGear||[]).filter(g=>!gearIds.has(g.id));
 if(extra.length){gears=gears.concat(extra);store.set('gears',gears,true);}
 function make(tag,cls='',str=''){const e=document.createElement(tag);e.className=cls;if(str)e.textContent=str;return e;}
 function button(str,callback,cls='btn'){const b=make('button',cls,str);b.type='button';b.addEventListener('click',callback);return b;}
 const posterImages=Object.freeze({
  ducat_01:{src:'assets/catalog/minotaur-redline.png',size:[1199,1312],alt:'Плакат Redline: Минотавр, пять упражнений и лестница от 10 до 1'},
  ducat_05:{src:'assets/catalog/05-humane-burpee.png',alt:'Плакат Redline: Humane Burpee, 15 махов в круге и лестница 10–1'},
  ducat_16:{src:'assets/catalog/16-helen.png',alt:'Плакат Redline: Helen, 3 круга: бег 400 м, 21 мах, 12 подтягиваний',russianSwing:true},
  ducat_17:{src:'assets/catalog/17-eva.png',alt:'Плакат Redline: Eva, 5 кругов: бег 800 м, 30 махов, 30 подтягиваний',russianSwing:true},
  ducat_18:{src:'assets/catalog/18-arnie.png',alt:'Плакат Redline: Arnie, 7 этапов и 234 повторения на время',russianSwing:true},
  ducat_19:{src:'assets/catalog/19-nate.png',alt:'Плакат Redline: Nate, 20 минут: 2 выхода на кольцах, 4 отжимания в стойке, 8 махов',russianSwing:true},
  ducat_51:{src:'assets/catalog/bonus-strict-nicole.png',alt:'Плакат Redline: строгая Николь, 20 минут, бег 400 м и подход строгих подтягиваний'}
 });
 const newRedlinePosters=Object.freeze({"ducat_03":{"src":"assets/catalog-redline/ducat_03.webp","alt":"Плакат ДУ Redline: Глубина · Deep Six","size":[1080,2222],"defaultOnly":true},"ducat_04":{"src":"assets/catalog-redline/ducat_04.webp","alt":"Плакат ДУ Redline: Броня · Armor Building","size":[1080,1275],"defaultOnly":true},"ducat_06":{"src":"assets/catalog-redline/ducat_06.webp","alt":"Плакат ДУ Redline: Simple & Sinister","size":[1080,4819],"defaultOnly":false},"ducat_07":{"src":"assets/catalog-redline/ducat_07.webp","alt":"Плакат ДУ Redline: Dry Fighting Weight","size":[1080,1343],"defaultOnly":true},"ducat_08":{"src":"assets/catalog-redline/ducat_08.webp","alt":"Плакат ДУ Redline: 10,000 Swing Challenge","size":[1080,1296],"defaultOnly":false},"ducat_09":{"src":"assets/catalog-redline/ducat_09.webp","alt":"Плакат ДУ Redline: Rite of Passage · жимовая часть","size":[1080,1624],"defaultOnly":true},"ducat_10":{"src":"assets/catalog-redline/ducat_10.webp","alt":"Плакат ДУ Redline: Soju and Tuba · строгий жим","size":[1080,1269],"defaultOnly":true},"ducat_11":{"src":"assets/catalog-redline/ducat_11.webp","alt":"Плакат ДУ Redline: Strength Aerobics","size":[1080,1405],"defaultOnly":true},"ducat_12":{"src":"assets/catalog-redline/ducat_12.webp","alt":"Плакат ДУ Redline: One Bell Built","size":[1080,1445],"defaultOnly":false},"ducat_13":{"src":"assets/catalog-redline/ducat_13.webp","alt":"Плакат ДУ Redline: Snatch Test 5","size":[1080,980],"defaultOnly":false},"ducat_14":{"src":"assets/catalog-redline/ducat_14.webp","alt":"Плакат ДУ Redline: Snatch Test 10","size":[1080,943],"defaultOnly":false},"ducat_15":{"src":"assets/catalog-redline/ducat_15.webp","alt":"Плакат ДУ Redline: Snatch & Windmill","size":[1080,1222],"defaultOnly":false},"ducat_20":{"src":"assets/catalog-redline/ducat_20.webp","alt":"Плакат ДУ Redline: Rankel","size":[1080,1222],"defaultOnly":false},"ducat_21":{"src":"assets/catalog-redline/ducat_21.webp","alt":"Плакат ДУ Redline: TK","size":[1080,1030],"defaultOnly":false},"ducat_22":{"src":"assets/catalog-redline/ducat_22.webp","alt":"Плакат ДУ Redline: Wittman","size":[1080,1092],"defaultOnly":false},"ducat_23":{"src":"assets/catalog-redline/ducat_23.webp","alt":"Плакат ДУ Redline: Whitten","size":[1080,1352],"defaultOnly":false},"ducat_24":{"src":"assets/catalog-redline/ducat_24.webp","alt":"Плакат ДУ Redline: Dork","size":[1080,1092],"defaultOnly":false},"ducat_25":{"src":"assets/catalog-redline/ducat_25.webp","alt":"Плакат ДУ Redline: Morrison","size":[1080,1197],"defaultOnly":false},"ducat_26":{"src":"assets/catalog-redline/ducat_26.webp","alt":"Плакат ДУ Redline: The Seven","size":[1080,1587],"defaultOnly":false},"ducat_27":{"src":"assets/catalog-redline/ducat_27.webp","alt":"Плакат ДУ Redline: Filthy Fifty","size":[1080,2037],"defaultOnly":false},"ducat_28":{"src":"assets/catalog-redline/ducat_28.webp","alt":"Плакат ДУ Redline: The Don","size":[1080,2012],"defaultOnly":false},"ducat_29":{"src":"assets/catalog-redline/ducat_29.webp","alt":"Плакат ДУ Redline: Strange","size":[1080,1222],"defaultOnly":false},"ducat_30":{"src":"assets/catalog-redline/ducat_30.webp","alt":"Плакат ДУ Redline: Schmalls","size":[1080,1673],"defaultOnly":false},"ducat_31":{"src":"assets/catalog-redline/ducat_31.webp","alt":"Плакат ДУ Redline: Garbo","size":[1080,1401],"defaultOnly":false},"ducat_32":{"src":"assets/catalog-redline/ducat_32.webp","alt":"Плакат ДУ Redline: Bowen","size":[1080,1482],"defaultOnly":false},"ducat_33":{"src":"assets/catalog-redline/ducat_33.webp","alt":"Плакат ДУ Redline: Daniel Ray","size":[1080,1717],"defaultOnly":false},"ducat_34":{"src":"assets/catalog-redline/ducat_34.webp","alt":"Плакат ДУ Redline: Paul Pena","size":[1080,1092],"defaultOnly":false},"ducat_35":{"src":"assets/catalog-redline/ducat_35.webp","alt":"Плакат ДУ Redline: Pyramid Double Helen","size":[1080,1128],"defaultOnly":false},"ducat_36":{"src":"assets/catalog-redline/ducat_36.webp","alt":"Плакат ДУ Redline: Цербер","size":[1080,1055],"defaultOnly":false},"ducat_37":{"src":"assets/catalog-redline/ducat_37.webp","alt":"Плакат ДУ Redline: Атлант","size":[1080,1445],"defaultOnly":false},"ducat_38":{"src":"assets/catalog-redline/ducat_38.webp","alt":"Плакат ДУ Redline: Титан","size":[1080,1315],"defaultOnly":false},"ducat_39":{"src":"assets/catalog-redline/ducat_39.webp","alt":"Плакат ДУ Redline: Гидра","size":[1080,1201],"defaultOnly":true},"ducat_40":{"src":"assets/catalog-redline/ducat_40.webp","alt":"Плакат ДУ Redline: Спартак","size":[1080,1222],"defaultOnly":false},"ducat_41":{"src":"assets/catalog-redline/ducat_41.webp","alt":"Плакат ДУ Redline: Феникс","size":[1080,1055],"defaultOnly":false},"ducat_42":{"src":"assets/catalog-redline/ducat_42.webp","alt":"Плакат ДУ Redline: Тор","size":[1080,795],"defaultOnly":false},"ducat_43":{"src":"assets/catalog-redline/ducat_43.webp","alt":"Плакат ДУ Redline: Кронос","size":[1080,1092],"defaultOnly":false},"ducat_44":{"src":"assets/catalog-redline/ducat_44.webp","alt":"Плакат ДУ Redline: Берсерк","size":[1080,1055],"defaultOnly":false},"ducat_45":{"src":"assets/catalog-redline/ducat_45.webp","alt":"Плакат ДУ Redline: Колосс","size":[1080,1185],"defaultOnly":false},"ducat_46":{"src":"assets/catalog-redline/ducat_46.webp","alt":"Плакат ДУ Redline: Ахиллес","size":[1080,1482],"defaultOnly":false},"ducat_47":{"src":"assets/catalog-redline/ducat_47.webp","alt":"Плакат ДУ Redline: Голиаф","size":[1080,1185],"defaultOnly":false},"ducat_48":{"src":"assets/catalog-redline/ducat_48.webp","alt":"Плакат ДУ Redline: Циклоп","size":[1080,1482],"defaultOnly":false},"ducat_49":{"src":"assets/catalog-redline/ducat_49.webp","alt":"Плакат ДУ Redline: Вулкан","size":[1080,1092],"defaultOnly":false},"ducat_50":{"src":"assets/catalog-redline/ducat_50.webp","alt":"Плакат ДУ Redline: Прометей","size":[1080,1482],"defaultOnly":false},"fuji_bronson_draft":{"src":"assets/catalog-redline/fuji_bronson_draft.webp","alt":"Плакат ДУ Redline: Бронсон","size":[1080,1649],"defaultOnly":false}});
 const fullTime=s=>[Math.floor(s/60)?Math.floor(s/60)+' мин':'',s%60?s%60+' с':''].filter(Boolean).join(' ')||'0 с';
 const modeLabel=p=>p.n===5?'Лестница · свой темп':modes[p.mode];
 function planSpecs(p){
  if(native(p))return '7 движений · ручные круги';
  const bits=[];
  if(p.mode==='emom')bits.push(`${p.rounds} × ${shortTime(p.intervalSeconds||60)}`);
  else if(p.seconds)bits.push(fullTime(p.seconds)+(p.mode==='amrap'||p.repeatPattern?'':' лимит'));
  else if(p.roundsSteps?.length)bits.push(p.roundsSteps.length+(p.mode==='strength'?' подх.':' кругов'));
  else if(p.rounds)bits.push(p.rounds+' кр.');
  if(p.mode==='intervals'&&p.steps?.length){
   const work=p.steps.map(x=>Number(x.seconds)||0);
   if(work.every(x=>x>0&&x===work[0]))bits.push(shortTime(work[0])+' работа');
   if(p.restSeconds)bits.push(shortTime(p.restSeconds)+' отдых между упражнениями');
  }else if(p.restSeconds)bits.push('отдых '+shortTime(p.restSeconds)+' между кругами');
  return bits.join(' · ') || 'Секундомер';
 }
 function createSheet(p){
  const sheet=make('section','ducat-sheet');
  sheet.setAttribute('aria-label','Плакат-схема '+p.name);
  const title=make('h3','','Плакат-схема'), band=make('div','ducat-sheet-band'),
   label=make('div'), tag=make('div','ducat-eyebrow','DAVINCI REDLINE / '+(p.n===51?'БОНУС':String(p.n).padStart(2,'0'))),
   mode=make('span','ducat-sheet-mode',modeLabel(p)), stats=make('p','ducat-stats'), body=make('div','ducat-scheme');
  label.append(tag,title);band.append(label,mode);sheet.append(band,stats,body);
  return {sheet,stats,body};
 }
 function showBronson(id){
  const result=oldDetail.call(null,id), p=byId.get(id);
  const c=complexes.find(x=>x.id===id), host=byEl('fujiDetailList');
  if(!c?.manualCircuit||!host)return result;
  const {sheet,stats,body}=createSheet(p);
  stats.textContent=`${c.prepSeconds||10} с подготовки · ${c.targetRounds||4} кр. · ${fullTime(c.restSeconds||180)} отдыха (можно изменить в таймере)`;
  body.append(stepList(c.exercises.map(x=>({name:exercises.find(e=>e.id===x.exId)?.name||'Упражнение'}))));
  host.replaceChildren(sheet);window.duComplexVisual.native(id);return result;
 }
 function isMatch(p,q){return !q||clean([p.name,p.group,...p.gear,modeLabel(p),String(p.n).padStart(2,'0')].join(' ')).includes(q);}
 function row(p){
  const buttonEl=button('',()=>openCard(p.id),'ducat-row');
  const no=make('span','ducat-num',p.n===51?'＋':String(p.n).padStart(2,'0'));
  const line=make('span','ducat-line'), b=make('b','',p.name), meta=make('small','',modeLabel(p)+' · '+planSpecs(p));
  line.append(b,meta);
  const mark=make('span','ducat-arrow','›');mark.setAttribute('aria-hidden','true');
  buttonEl.append(no,line,mark);
  buttonEl.dataset.catalogId=p.id;
  return buttonEl;
 }
 const oldRender=renderCompsTab;
 renderCompsTab=function(){
  const host=byEl('compsList'), q=clean(byEl('compSearchInput')?.value).trim();
  if(!host)return;
  // Preserve all legacy folders and covers; curated rows have a single separate home.
  const snapshot=complexes;
  try {complexes=snapshot.filter(c=>!byId.has(c.id));oldRender.apply(this,arguments);}
  finally {complexes=snapshot;}
  const regular=complexes.filter(c=>!byId.has(c.id)&&clean(c.name).includes(q)).length;
  const matches=list.filter(p=>isMatch(p,q));
  byEl('compsCount').textContent=String(regular+matches.length);
  if(!matches.length)return;
  if(!regular)host.replaceChildren();
  const head=make('div','ducat-head');
  head.append(make('div','ducat-eyebrow','DAVINCI REDLINE COLLECTION'),make('h3','','50 комплексов + «Николь»'),
   make('p','note','Нагрузка, этапы и таймер уже настроены. В смешанных комплексах проверь список снарядов.'));
  const block=make('div','ducat-collection');block.append(head);
  for(const name of groups){
   const entries=matches.filter(p=>p.group===name);if(!entries.length)continue;
   const box=make('details','ducat-group');box.open=!!q||openGroups.has(name);
   const summary=make('summary','',name), count=make('span','ducat-counter',String(entries.length));summary.append(count);box.append(summary);
   const body=make('div','ducat-group-body');entries.forEach(p=>body.append(row(p)));box.append(body);
   box.addEventListener('toggle',()=>{if(!q){if(box.open)openGroups.add(name);else openGroups.delete(name);}});block.append(box);
  }
  host.prepend(block);
 };
 function dose(x){
  const metric=x.feet?`${x.feet} ft (${x.meters.toLocaleString('ru')} м)`:x.meters?`${x.meters.toLocaleString('ru')} м`:x.seconds?`${x.seconds} с`:x.maxReps?'по факту':x.reps!=null?x.reps+' повт.':'';
  return [metric,x.side==='L'?'левая':x.side==='R'?'правая':'',x.restSeconds?'отдых '+shortTime(x.restSeconds):''].filter(Boolean).join(' · ');
 }
 function stepList(rows,amountFor=dose){
  const ol=make('ol','ducat-steps');
  for(const [i,x] of (rows||[]).entries()){
   const li=make('li'), body=make('div','ducat-movement');
   const mark=make('span','ducat-step-num',String(i+1).padStart(2,'0'));mark.setAttribute('aria-hidden','true');li.append(mark);
   body.append(make('b','',x.name));
   if(x.note)body.append(make('small','note',x.note));
   li.append(body);const amount=amountFor(x,i);if(amount)li.append(make('span','ducat-dose',amount));ol.append(li);
  }
  return ol;
 }
 // Compare everything except repetitions. A distance, side, note or rest change
 // is a distinct prescription, not a repetition ladder.
 function repLadder(rounds){
  const signature=step=>JSON.stringify(Object.entries(step).filter(([k])=>k!=='reps').sort(([a],[b])=>a.localeCompare(b)));
  const base=rounds[0];
  if(!base.length||!rounds.every(r=>r.length===base.length&&r.every((x,i)=>signature(x)===signature(base[i]))))return null;
  const columns=base.map((x,i)=>rounds.map(r=>r[i].reps));
  if(!columns.some(c=>c.some(n=>n!==c[0])))return null;
  if(columns.some(c=>c.some(n=>n!==c[0])&&!c.every(n=>Number.isInteger(n)&&n>=0)))return null;
  return columns;
 }
 function compactReps(values){
  const delta=values[1]-values[0];
  if(values.length>=3&&Math.abs(delta)===1&&values.every((n,i)=>n===values[0]+delta*i))return values[0]+' → '+values.at(-1);
  return values.join(' / ');
 }
 function roundScheme(host,plan,selectedIndex,onSelect){
  const rounds=plan.roundsSteps, strength=plan.mode==='strength', unit=strength?'Этап':'Круг';
  if(rounds.length===1){host.append(make('h3','','Последовательность'),stepList(rounds[0]));return;}
  if(rounds.every(r=>JSON.stringify(r)===JSON.stringify(rounds[0]))){
   host.append(make('h3','',strength?'В каждом этапе':'В каждом круге'),stepList(rounds[0]));return;
  }
  const ladder=repLadder(rounds);
  if(ladder){
   host.append(make('h3','','Повторения по '+(strength?'этапам':'кругам')));
   host.append(stepList(rounds[0],(x,i)=>{
    const col=ladder[i];
    if(col.every(n=>n===col[0]))return dose(x);
    return dose({...x,reps:null}) ? compactReps(col)+' повт. · '+dose({...x,reps:null}) : compactReps(col)+' повт.';
   }));
   return;
  }
  const selection=selectOptions(rounds.map((_,i)=>[i,unit+' '+(i+1)+' из '+rounds.length]));
  const panel=make('div','ducat-round-panel');
  selection.value=String(Math.min(selectedIndex,rounds.length-1));
  const show=()=>{panel.replaceChildren(stepList(rounds[Number(selection.value)]));};
  selection.addEventListener('change',()=>{onSelect(Number(selection.value));show();});
  host.append(labelled(strength?'Выбери этап':'Выбери круг',selection),panel);show();
 }
 function labelled(name,node){const label=make('label','ducat-field',name);label.append(node);return label;}
 function selectOptions(entries){
  const s=make('select','field-input');
  entries.forEach(([val,label])=>{const o=make('option','',label);o.value=val;s.append(o);});return s;
 }
 function effective(p,opts={}){
  const selected=p.presets?.[opts.preset||0];
  const out={...p,...selected,prepSeconds:opts.prep??p.prepSeconds};
  if(opts.rounds&&p.roundOptions?.includes(opts.rounds))out.rounds=opts.rounds;
  if(opts.mins&&p.minuteOptions?.includes(opts.mins))out.seconds=opts.mins*60;
  if(opts.weight>0)out.weight=opts.weight;
  out.presetLabel=selected?.label||'';
  if(posterImages[p.id]?.russianSwing){
   out.posterSwing=opts.posterSwing===true;
   out.presetLabel=out.posterSwing?'Вариант ДУ · мах до плеч':'Мах над головой';
   if(out.posterSwing){
    out.steps=out.steps.map(x=>x.exId==='ducat_ex_swing_crossfit'?{...x,exId:'bone_ex_16',name:'Русский мах гирей до уровня плеч'}:x);
   }
  }
  return out;
 }
 function occupied(){
  return window.duCatalogRunner.isActive()||!!execState||!!amrapRun||!!fujiRun||!!duPendingSave||byEl('execScreen')?.classList.contains('on');
 }
 function wrapResult(plan,planned){
  const attempt=planned?.id||'ducat_session_'+uid();
  return async result=>{
   if(!result.sets?.length)return false;
   const start=new Date(result.startedAt||result.date), day=planned?.date||isoDate(start), date=localScheduleDate(day);
   const time=String(start.getHours()).padStart(2,'0')+':'+String(start.getMinutes()).padStart(2,'0');
   const xp=du20Xp(result.elapsedSeconds,date,attempt);
   const oldHistory=store.get('fujiHistory',[]), saved=oldHistory.find(x=>x?.duCatalogAttempt===attempt);
   if(saved&&completions[day]?.[attempt]?.done)return true;
   const done=result.exerciseStats.map(e=>{
    const matched=result.sets.filter(s=>s.exId===e.exId);
    const gear=exercises.find(x=>x.id===e.exId)?.gears||[];
    const weight=gear.some(x=>x==='kb'||x==='bb'||x==='ducat_gear_belt')?(plan.weight||0):0;
    return {exId:e.exId,sets:e.sets,reps:e.reps,repsPerSet:matched.map(v=>v.reps),time:e.seconds,meters:e.meters,weight,weightPerSet:matched.map(()=>weight),twoSides:false};
   });
   const resultWithTags={...result,calendarId:attempt,calendarDate:day,duCatalogAttempt:attempt,preset:plan.presetLabel,weight:plan.weight||0,startedAt:result.startedAt||result.date};
   const generatedPlan={id:attempt,name:plan.name,time,days:[date.getDay()],startDate:day,endDate:day,duCatalogId:plan.id,exercises:done};
   if(!await setTrainDone(date,attempt,true,xp,done,result.elapsedSeconds,Math.floor(start.getTime()),Date.parse(result.date),{0:result.rounds},{plan:generatedPlan,result:resultWithTags}))return false;
   const xpSaved=saved||addXp(xp,plan.name,{exercises:done});
   fujiHistoryRender();renderWeek();renderMonth();renderTrainings();renderStats();duRenderWorkoutDay();
   toast(xpSaved?'Тренировка сохранена':'Тренировка сохранена, детализация XP не сохранилась');
   return true;
  };
 }
 function begin(p,opts={},planned=null){
  if(occupied()){toast('Сначала заверши открытый таймер');return false;}
  if(native(p)){showBronson(p.id);return true;}
  const plan=effective(p,opts);
  return window.duCatalogStart(plan,{calendarId:planned?.id,calendarDate:planned?.date,onSave:wrapResult(plan,planned)});
 }
 async function schedule(p,opts,key,time){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||key<isoDate(new Date())||!/^\d{2}:\d{2}$/.test(time)){
   toast('Укажи сегодняшнюю или будущую дату и время');return false;
  }
  const date=localScheduleDate(key), c=complexes.find(x=>x.id===p.id);
  if(!c){toast('Подожди загрузку базы упражнений');return false;}
  const plan={id:'ducat_plan_'+uid(),name:p.name,days:[date.getDay()],time,startDate:key,endDate:key,
    exercises:structuredClone(c.exercises),duCatalogId:p.id,duCatalogOptions:opts};
  const result=await duUpdateTrainings(current=>[...current,plan]);
  if(!result.ok)return false;
  navTo('v-main');duSetPlanTab('calendar');selectDate(date);renderTrainings();renderWeek();renderMonth();renderStats();
  toast('Комплекс добавлен в план');return true;
 }
 function openCard(id,focusPlan=false){
  const p=byId.get(id);
  if(!p)return;
  if(native(p))return showBronson(id);
  if(byEl('m-du-catalog'))return;
  const d=make('dialog','ducat-dialog');d.id='m-du-catalog';d.setAttribute('aria-label',p.name);
  const shell=make('div','ducat-shell'), head=make('header','ducat-detail-head'), intro=make('div'),
    title=make('h2','',p.name), no=make('div','ducat-eyebrow','REDLINE / '+(p.n===51?'БОНУС':String(p.n).padStart(2,'0'))),
    close=button('×',()=>d.close(),'btn ducat-close');
  close.setAttribute('aria-label','Закрыть карточку');intro.append(no,title);head.append(intro,close);const visual=make('div','du-complex-visual');shell.append(head,visual);
  const badges=make('div','ducat-tags');
  for(const x of [modeLabel(p),...(p.gear.length?p.gear:['Без снаряда'])])badges.append(make('span','',x));
  shell.append(badges,make('p','ducat-note',p.note));
  const options=make('div','ducat-grid'), prep=make('input','field-input'), weight=make('input','field-input');prep.type='number';prep.min='0';prep.max='180';prep.value=String(p.prepSeconds??10);weight.type='number';weight.min='0';weight.max='999';weight.step='0.5';weight.placeholder='Не указан';
  options.append(labelled('Подготовка, с',prep));
  if(p.gear.includes('Гиря')||p.gear.includes('Две гири')||p.gear.includes('Штанга'))options.append(labelled('Вес снаряда, кг',weight));
  let presets=null, minutes=null, rounds=null;
  if(p.presets?.length) {presets=selectOptions(p.presets.map((x,i)=>[i,x.label]));options.append(labelled('Вариант программы',presets));}
  if(p.roundOptions?.length){rounds=selectOptions(p.roundOptions.map(x=>[x,x+' кр.']));rounds.value=p.rounds;options.append(labelled('Круги / минуты в EMOM',rounds));}
  if(p.minuteOptions?.length){minutes=selectOptions(p.minuteOptions.map(x=>[x,x+' мин']));minutes.value=p.seconds/60;options.append(labelled('Продолжительность',minutes));}
  let swing=null;
  if(posterImages[p.id]?.russianSwing){
   swing=selectOptions([['du','Как на плакате · мах до плеч'],['oh','Мах над головой (схема упражнений)']]);options.append(labelled('Вариант маха',swing));
  }
  shell.append(options);
  const opts=()=>({posterSwing:swing?.value==='du',prep:Math.min(180,Math.max(0,Number(prep.value)||0)),weight:Math.min(999,Math.max(0,Number(weight.value)||0)),preset:Number(presets?.value||0),rounds:Number(rounds?.value||0),mins:Number(minutes?.value||0)});
  const {sheet,stats,body:scheme}=createSheet(p);
  let visualKey, selectedRound=0;
  function preview(){
   const current=effective(p,opts());
   stats.textContent=[planSpecs(current),current.presetLabel,current.prepSeconds>0?'Подготовка '+fullTime(current.prepSeconds):'Без подготовки'].filter(Boolean).join(' · ');scheme.replaceChildren();
   if(current.preSteps?.length)scheme.append(make('h3','','Перед кругами'),stepList(current.preSteps));
   if(current.roundsSteps?.length)roundScheme(scheme,current,selectedRound,i=>{selectedRound=i;});
   else scheme.append(make('h3','',current.rounds===1?'Последовательность':'Упражнения по порядку'),stepList(current.steps));
   if(current.postSteps?.length)scheme.append(make('h3','','После кругов'),stepList(current.postSteps));
   const art=posterImages[p.id];
   const fresh=newRedlinePosters[p.id], base=p.presets?.[0]||p;
   const defaults=(!p.presets||current.presetLabel===p.presets[0].label)&&
    (current.rounds===(base.rounds??p.rounds))&&(current.seconds===(base.seconds??p.seconds))&&
    current.prepSeconds===p.prepSeconds;
   const shownArt=art&&(!art.russianSwing||current.posterSwing)?art:fresh&&defaults?fresh:null;
   const rows=[...(current.preSteps||[]),...(current.roundsSteps?.flat()||current.steps||[]),...(current.postSteps||[])];
   const key=shownArt?.src||JSON.stringify(rows);
   if(key!==visualKey){
    visualKey=key;
    const notes=p.n===1?['Обязательных пауз нет. При необходимости можно отдохнуть, не останавливая секундомер.']:p.n===18?['Плакат показывает схему, не рекомендуемый вес. Для такого объёма подбирай масштабирование заранее.']:[];
    window.duComplexVisual.render(visual,rows,shownArt&&{size:[1024,1536],...shownArt},notes);
   }
  }
  [presets,minutes,rounds,swing].filter(Boolean).forEach(e=>e.addEventListener('change',()=>{selectedRound=0;preview();}));
  prep.addEventListener('input',preview);
  preview();
  const actions=make('div','ducat-actions');
  actions.append(button('▶ Запустить таймер',()=>{const v=opts();if(occupied()){toast('Сначала заверши открытый таймер');return;}d.close();begin(p,v);},'btn btn-primary'));
  const schedulePanel=make('details','ducat-plan');schedulePanel.open=focusPlan;
  const controls=make('div','ducat-grid'), date=make('input','field-input'), time=make('input','field-input');
  date.type='date';date.value=date.min=isoDate(new Date());time.type='time';time.value='18:00';
  controls.append(labelled('Дата',date),labelled('Время',time));
  schedulePanel.append(make('summary','','Добавить в календарь'),controls,button('Запланировать',async e=>{const btn=e.currentTarget;if(btn.disabled)return;btn.disabled=true;try{if(await schedule(p,opts(),date.value,time.value))d.close();}finally{btn.disabled=false;}},'btn btn-full'));
  shell.append(actions,sheet,schedulePanel);

  if(p.source){const a=make('a','ducat-source','Источник схемы ↗');a.href=p.source;a.target='_blank';a.rel='noopener noreferrer';shell.append(a);}
  d.append(shell);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
 }
 const oldDetail=fujiDetail;
 fujiDetail=function(id){if(byId.has(id))return openCard(id);const result=oldDetail.apply(this,arguments);window.duComplexVisual.native(id);return result;};
 const oldStart=startTrainExecution;
 startTrainExecution=function(id){
  const tr=trainings.find(t=>t.id===id), p=byId.get(tr?.duCatalogId);
  if(!p){if(window.duCatalogRunner.isActive()){toast('Сначала заверши открытый таймер');return;}return oldStart.apply(this,arguments);}
  if(isTrainDone(selectedDate,tr)||!isTrainScheduled(tr,selectedDate))return;
  const date=isoDate(selectedDate);
  if(date>isoDate(new Date())){toast('Будущую тренировку запустить нельзя');return;}
  return begin(p,tr.duCatalogOptions,{id:tr.id,date});
 };
 const oldPick=pickComplex;
 pickComplex=function(id){
  if(byId.has(id)&&!native(byId.get(id))&&pickTarget==='train'){
   closeModal('m-pick-comp');closeModal('m-train');openCard(id,true);return;
  }
  return oldPick.apply(this,arguments);
 };
 const oldSummary=fujiSummary;
 fujiSummary=function(r){
  const out=oldSummary.apply(this,arguments);
  if(!r?.duCatalogAttempt)return out;
  const details=[r.preset,r.weight>0?'Вес: '+r.weight+' кг':'',r.meters>0?'Дистанция: '+r.meters.toLocaleString('ru',{maximumFractionDigits:2})+' м':''].filter(Boolean);
  return details.length?'<p>'+escapeHtml(details.join(' · '))+'</p>'+out:out;
 };
 window.duCatalog=Object.freeze({list,byId,openCard,begin,effective});
 renderCompsTab();
})();
