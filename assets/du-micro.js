(() => {
  'use strict';
  const fallbackEquipment='Без снарядов';
  const routes=[
    {key:'lever',name:'Передний вис',steps:[
      {key:'hollow',id:'du_fl_hollow_hold',name:'Лодочка на спине',gear:fallbackEquipment,note:'Начни с согнутых коленей, поясницу удерживай у пола. Опусти ноги раньше, если теряешь положение.'},
      {key:'active',id:'du_fl_active_hang',name:'Активный вис',gear:'Устойчивый турник; можно подставку под ноги',note:'Прямые руки, плечи слегка вниз. Оставь часть веса на ногах; прекрати удержание, если не получается сохранить положение.'},
      {key:'scapular',id:'du_fl_scapular_pull',name:'Лопаточные подтягивания',gear:'Устойчивый турник',note:'Из виса слегка подними корпус движением лопаток, не сгибая локти. Опускайся плавно; не работай до отказа.'}
    ]},
    {key:'pistol',name:'Пистолетик',steps:[
      {key:'sit',name:'Присед к высокой опоре',gear:'Устойчивый стул или скамья',note:'Обе стопы на полу. Коснись сиденья без падения и встань без рывка. Высота должна быть комфортной.'},
      {key:'support',name:'Пистолетик с опорой',gear:'Неподвижная опора для руки',note:'Возьмись за неподвижную опору. Приседай неглубоко на одной ноге, сохраняя всю стопу на полу. Чередуй стороны.'},
      {key:'box',name:'Пистолетик до высокой опоры',gear:'Устойчивый стул и неподвижная опора для руки',note:'Подконтрольно коснись сиденья и встань на той же ноге. Можно помочь рукой. Чередуй стороны; не спеши снижать высоту.'}
    ]},
    {key:'flag',name:'Флаг',steps:[
      {key:'knees',name:'Боковая планка с колен',gear:fallbackEquipment,note:'Локоть под плечом, колени согнуты. Приподними таз, не разворачивая грудь. Можно сделать по одному удержанию на сторону, отдельно.'},
      {key:'side',name:'Боковая планка с опорой на стопы',gear:fallbackEquipment,note:'Локоть под плечом, таз не провисает. Держи недолго. Если тяжело, вернись к опоре на колени.'},
      {key:'reach',name:'Боковая планка с верхней рукой над головой',gear:fallbackEquipment,note:'По желанию вытяни свободную руку над головой, если плечу комфортно. Сохраняй боковую линию. Это подготовка, не удержание флага.'}
    ]}
  ];
  const doses={
    hollow:{sec:15}, active:{sec:8}, scapular:{reps:3},
    sit:{reps:5}, support:{reps:3,bilateral:true}, box:{reps:2,bilateral:true},
    knees:{sec:10,bilateral:true}, side:{sec:8,bilateral:true}, reach:{sec:5,bilateral:true}
  };
  routes.forEach(route=>route.steps.forEach(step=>{step.id||='du_micro_ex_'+route.key+'_'+step.key;step.dose=doses[step.key];}));
  const sides={left:'слева',right:'справа'};
  const doseLabel=s=>s.dose.sec?'1 удержание · '+s.dose.sec+' с'+(s.dose.bilateral?' на сторону':''):
    s.dose.reps+' повт.'+(s.dose.bilateral?' на сторону':'');
  function recordedDose(item){
    const m=item?.microStep;
    if(m?.mode==='hold'&&item.time>0)return item.time+' с удержания'+(sides[m.side]?' · '+sides[m.side]:'');
    if(m?.mode==='reps'&&item.reps>0){
      const lr=m.counts;
      if(lr&&Number(lr.left)>=0&&Number(lr.right)>=0)return [lr.left>0?'Левая: '+lr.left:'',lr.right>0?'Правая: '+lr.right:''].filter(Boolean).join(' · ')+' повт.';
      return item.reps+' повт.';
    }
    return '';
  }
  window.duMicroDoseText=recordedDose;
  const id=name=>document.getElementById(name),card=id('duMicro');
  const manual=id('duMicroManual'),choose=id('duMicroChoose'),form=id('duMicroForm'),button=id('duMicroCommit'),error=id('duMicroError');
  if(!card||!manual||!choose)return;
  // Only selection is a convenience preference. Logs and quality live in the existing IDB completion.
  const pref='duMicroRouteSelection';
  function readPrefs(){try{const p=JSON.parse(localStorage.getItem(pref));return p&&typeof p==='object'?{route:p.route,steps:{...p.steps}}:{steps:{}};}catch(_){return {steps:{}};}}
  const settings=readPrefs(),goals=id('duMicroGoals');
  function persist(){try{localStorage.setItem(pref,JSON.stringify(settings));}catch(_){/* Selection still works in this tab. */}}
  let day='',holdSide='left',draft=null,writing=false,prev=null,progress={},drawnStep='';
  const today=()=>isoDate(new Date());
  const routeNow=()=>routes.find(r=>r.key===settings.route)||routes[0];
  const stepIndex=route=>Math.max(0,route.steps.findIndex(s=>s.key===settings.steps[route.key]));
  function tally(){
    if(prev===completions)return;prev=completions;progress={};
    for(const [date,entries] of Object.entries(completions||{})){
      for(const [key,value] of Object.entries(entries||{})){
        if(!key.startsWith('du_micro_')||!value?.done)continue;
        const m=value.exercises?.[0]?.microStep;
        if(!m||m.quality!==true)continue;
        const token=m.route+'/'+m.step;(progress[token]||=new Set()).add(date);
      }
    }
  }
  function draw(){
    const now=today();
    if(day!==now){day=now;holdSide='left';}
    tally();
    const route=routeNow(),index=stepIndex(route),clip=route.steps[index];
    const done=Object.entries(completions[day]||{}).filter(([key,v])=>key.startsWith('du_micro_')&&v?.done);
    const total=done.reduce((a,[,v])=>a+(Number(v.elapsedSeconds)||0),0);
    const marked=progress[route.key+'/'+clip.key]?.size||0;
    id('duMicroTier').textContent='Ступень '+(index+1)+' из '+route.steps.length+(marked?' · дней с отметкой: '+marked:'');
    id('duMicroName').textContent=clip.name;
    id('duMicroGear').textContent=clip.gear;
    id('duMicroNote').textContent=clip.note;
    id('duMicroDose').textContent=doseLabel(clip);
    id('duMicroStart').textContent=clip.dose.sec?'Таймер · '+clip.dose.sec+' с':'Счётчик повторов';
    id('duMicroSideRow').hidden=!(clip.dose.sec&&clip.dose.bilateral);
    const dayText=done.length?'Записано сегодня: '+done.length+(total?' · '+formatWorkoutTime(total):''):'Выбери один из трёх навыков';
    id('duMicroStatus').textContent=dayText+(marked>=2&&index<route.steps.length-1?' · Если эта ступень даётся легко, можно посмотреть следующую.':'');
    card.classList.toggle('du-micro-done',done.length>0);
    card.querySelectorAll('[data-micro-side]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.microSide===holdSide)));
    goals.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.skill===route.key)));
    if(drawnStep!==route.key+'/'+clip.key){
      drawnStep=route.key+'/'+clip.key;
      card.dataset.route=route.key;card.dataset.step=clip.key;
      document.dispatchEvent(new CustomEvent('du:micro-step',{detail:detail({route:route.key,clip})}));
    }
  }
  function occupied(){
    return !!execState||!!amrapRun||!!fujiRun||!!duPendingSave||window.duCatalogRunner.isActive()||!!document.querySelector('#execScreen.on')||id('duFrontCancel')?.hidden===false;
  }
  function detail(entry){const {clip}=entry;return {route:entry.route,step:clip.key,exerciseId:clip.id,name:clip.name};}
  function mountArt(host,task){
    host.replaceChildren();
    if(typeof window.duMicroArt?.render!=='function')return;
    const panel=document.createElement('details'),summary=document.createElement('summary'),view=document.createElement('div');
    summary.textContent='Техника';panel.append(summary,view);host.append(panel);
    try{window.duMicroArt.render(view,detail(task));}catch(e){panel.remove();console.error('Micro-step art',e);}
  }
  async function save(entry,actual,start,end=null,quality=false){
    if(!Number.isFinite(+start))return false;
    const dayKey=isoDate(start),date=localScheduleDate(dayKey),name=entry.clip.name+' · Микрошаг';
    const m={route:entry.route,step:entry.clip.key,quality:quality===true};
    const item={exId:entry.clip.id,exName:entry.clip.name,sets:1,microStep:m};
    let seconds;
    if(entry.clip.dose.sec){
      if(!Number.isInteger(actual.seconds)||actual.seconds<1||actual.seconds>3600)return false;
      seconds=actual.seconds;item.type='time';item.time=seconds;m.mode='hold';
      if(entry.side)m.side=entry.side;
    }else{
      const reps=actual.reps;
      if(!Number.isInteger(reps)||reps<1||reps>1998)return false;
      item.type='reps';item.reps=reps;item.repsPerSet=[reps];m.mode='reps';
      if(actual.counts)m.counts=actual.counts;
    }
    const plan={id:entry.id,name,time:String(start.getHours()).padStart(2,'0')+':'+String(start.getMinutes()).padStart(2,'0'),
      days:[date.getDay()],startDate:dayKey,endDate:dayKey,exercises:[item]};
    // Plan and completion are committed together; no separate XP or quality write can block the log.
    if(!await setTrainDone(date,entry.id,true,seconds===undefined?0:Math.round(seconds/60*100)/100,[item],seconds,end?+start:undefined,end?+end:undefined,undefined,{plan})
      &&!completions[dayKey]?.[entry.id]?.done)return false;
    renderTrainings();renderWeek();renderMonth();renderStats();draw();
    return true;
  }
  function entry(){const route=routeNow(),clip=route.steps[stepIndex(route)];return {id:'du_micro_'+uid(),route:route.key,clip,
    side:clip.dose.sec&&clip.dose.bilateral?holdSide:null};}
  function btn(label){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;return b;}
  card.querySelectorAll('[data-micro-side]').forEach(x=>x.addEventListener('click',()=>{draw();holdSide=x.dataset.microSide;draw()}));
  for(const route of routes){
    const b=btn(route.name);b.dataset.skill=route.key;
    b.addEventListener('click',()=>{settings.route=route.key;persist();draw();});
    goals.append(b);
  }
  id('duMicroReplace').addEventListener('click',()=>{
    draw();
    const route=routeNow(),host=id('duMicroChoices');
    id('duMicroChooseTitle').textContent=route.name+' · ступени';
    host.replaceChildren(...route.steps.map((clip,i)=>{
      const b=btn('');b.classList.add('du-micro-stage-btn');
      b.setAttribute('aria-pressed',String(i===stepIndex(route)));
      const title=document.createElement('strong'),meta=document.createElement('small');
      title.textContent=(i+1)+'. '+clip.name;
      meta.textContent=doseLabel(clip)+' · '+clip.gear; b.append(title,meta);
      b.addEventListener('click',()=>{settings.steps[route.key]=clip.key;persist();choose.close();draw();id('duMicroStart').focus()});
      return b;
    }));
    choose.showModal();
  });
  id('duMicroChooseClose').addEventListener('click',()=>choose.close());
  id('duMicroStart').addEventListener('click',()=>{
    draw();if(occupied()){toast('Сначала заверши открытый таймер');return;}
    const task=entry(),clip=task.clip;
    if(!clip.dose.sec){openForm(task,true);return;}
    const side=task.side?' · '+sides[task.side]:'';
    window.duCatalogStart({id:task.id,name:clip.name+side,mode:'intervals',rounds:1,prepSeconds:3,
      steps:[{exId:clip.id,name:clip.name,seconds:clip.dose.sec,note:clip.note+' Можно завершить раньше.',side:task.side}]},{
      micro:true,microQuality:true,microSingleHold:true,microDetail:detail(task),
      onSave:r=>save(task,{seconds:r.sets?.[0]?.seconds},new Date(r.startedAt),new Date(r.date),r.microQuality)
    });
  });
  const host=id('duMicroActual');
  function actualField(key,label,max,interactive){
    const row=document.createElement('div');row.className='du-micro-actual-row';
    const labelEl=document.createElement('label'),input=document.createElement('input');
    labelEl.textContent=label;input.type='number';input.inputMode='numeric';input.min='0';input.max=String(max);input.step='1';
    input.className='field-input';input.name=key;input.placeholder='0';
    if(interactive)input.value='0';
    labelEl.append(input);row.append(labelEl);
    if(interactive){
      for(const delta of [-1,1]){
        const b=btn(delta>0?'+1':'−1');b.setAttribute('aria-label',(delta>0?'Добавить повтор: ':'Убрать повтор: ')+label);
        b.addEventListener('click',()=>{const v=input.valueAsNumber;input.value=Math.max(0,Math.min(max,(Number.isInteger(v)?v:0)+delta));});
        row.append(b);
      }
    }
    return row;
  }
  function openForm(task,interactive=false){
    const clip=task.clip;
    draft={...task,time:new Date()};
    const side=task.side?' · '+sides[task.side]:'';
    id('duMicroManualTitle').textContent=clip.name+side;
    id('duMicroFormNote').textContent=clip.dose.sec?'Укажи фактическое время одного удержания.':
      'Ориентир: '+doseLabel(clip)+'. Отмечай только сделанные повторы. Таймера нет.';
    mountArt(id('duMicroFormArt'),task);host.replaceChildren();
    if(clip.dose.sec)host.append(actualField('seconds','Секунды',3600,false));
    else if(clip.dose.bilateral){
      host.append(actualField('left','Левая нога',999,interactive),actualField('right','Правая нога',999,interactive));
    }else host.append(actualField('reps','Повторы',999,interactive));
    id('duMicroManualQuality').checked=false;error.hidden=true;
    manual.showModal();
  }
  id('duMicroMark').addEventListener('click',()=>{draw();openForm(entry());});
  id('duMicroManualClose').addEventListener('click',()=>{if(!writing)manual.close()});
  manual.addEventListener('cancel',e=>{if(writing)e.preventDefault()});
  manual.addEventListener('close',()=>{draft=null;});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(writing||!draft)return;
    const field=key=>{const input=form.elements.namedItem(key);return input?.value===''?0:input?.valueAsNumber;};
    let actual;
    if(draft.clip.dose.sec)actual={seconds:field('seconds')};
    else if(draft.clip.dose.bilateral){
      const left=field('left'),right=field('right');actual={reps:left+right,counts:{left,right}};
    }else actual={reps:field('reps')};
    const value=actual.seconds??actual.reps,secondsMode=draft.clip.dose.sec;
    if(!Number.isInteger(value)||value<1||value>(secondsMode?3600:1998)){
      error.textContent=secondsMode?'Укажи фактическую длительность удержания.':'Нет отмеченных повторов. Можно просто закрыть окно.';
      error.hidden=false;return;
    }
    const controls=form.querySelectorAll('input,button');
    writing=true;controls.forEach(x=>x.disabled=true);error.hidden=true;
    try{
      if(await save(draft,actual,draft.time,null,id('duMicroManualQuality').checked)){manual.close();return;}
    }catch(e){console.error('Micro-step save',e);}
    finally{writing=false;controls.forEach(x=>x.disabled=false);}
    error.textContent='Шаг не записался. Введённые данные остались, можно повторить.';error.hidden=false;
  });
  const base=renderHome;
  renderHome=function(...args){const result=base.apply(this,args);draw();return result;};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
  window.addEventListener('pageshow',draw);
  draw();
})();
