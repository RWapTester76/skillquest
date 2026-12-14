(() => {
  'use strict';
  const fallbackEquipment='Без снарядов';
  const routes=[
    {key:'lever',name:'Передний вис',steps:[
      {key:'hollow',id:'du_fl_hollow_hold',name:'Лодочка на спине',gear:fallbackEquipment,note:'Начни с согнутых коленей. Короткие попытки; поясница остаётся у пола.'},
      {key:'active',id:'du_fl_active_hang',name:'Активный вис',gear:'Устойчивый турник; можно подставку под ноги',note:'Прямые руки, плечи слегка вниз. Оставь часть веса на ногах, если тяжело. Отдыхай между короткими попытками.'},
      {key:'scapular',id:'du_fl_scapular_pull',name:'Лопаточные подтягивания',gear:'Устойчивый турник',note:'Из виса слегка подними корпус движением лопаток, не сгибая локти. Опускайся плавно; не работай до отказа.'}
    ]},
    {key:'pistol',name:'Пистолетик',steps:[
      {key:'sit',name:'Присед к высокой опоре',gear:'Устойчивый стул или скамья',note:'Обе стопы на полу. Коснись сиденья без падения и встань без рывка. Высота должна быть комфортной.'},
      {key:'support',name:'Пистолетик с опорой',gear:'Неподвижная опора для руки',note:'Возьмись за неподвижную опору. Приседай неглубоко на одной ноге, сохраняя всю стопу на полу. Чередуй стороны.'},
      {key:'box',name:'Пистолетик до высокой опоры',gear:'Устойчивый стул и неподвижная опора для руки',note:'Подконтрольно коснись сиденья и встань на той же ноге. Можно помочь рукой. Чередуй стороны; не спеши снижать высоту.'}
    ]},
    {key:'flag',name:'Флаг',steps:[
      {key:'knees',name:'Боковая планка с колен',gear:fallbackEquipment,note:'Локоть под плечом, колени согнуты. Приподними таз, не разворачивая грудь. Короткие попытки на обе стороны.'},
      {key:'side',name:'Боковая планка с опорой на стопы',gear:fallbackEquipment,note:'Локоть под плечом, таз не провисает. Сделай короткие спокойные попытки с обеих сторон. Если тяжело, вернись к опоре на колени.'},
      {key:'reach',name:'Боковая планка с верхней рукой над головой',gear:fallbackEquipment,note:'По желанию вытяни свободную руку над головой, если плечу комфортно. Сохраняй боковую линию. Это подготовка, не удержание флага.'}
    ]}
  ];
  routes.forEach(route=>route.steps.forEach(step=>{step.id||='du_micro_ex_'+route.key+'_'+step.key;}));
  const id=name=>document.getElementById(name),card=id('duMicro');
  const manual=id('duMicroManual'),choose=id('duMicroChoose'),form=id('duMicroForm'),button=id('duMicroCommit'),error=id('duMicroError');
  if(!card||!manual||!choose)return;
  // Only selection is a convenience preference. Logs and quality live in the existing IDB completion.
  const pref='duMicroRouteSelection';
  function readPrefs(){try{const p=JSON.parse(localStorage.getItem(pref));return p&&typeof p==='object'?{route:p.route,steps:{...p.steps}}:{steps:{}};}catch(_){return {steps:{}};}}
  const settings=readPrefs(),goals=id('duMicroGoals');
  function persist(){try{localStorage.setItem(pref,JSON.stringify(settings));}catch(_){/* Selection still works in this tab. */}}
  let day='',minutes=3,draft=null,writing=false,prev=null,progress={};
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
    if(day!==now){day=now;minutes=3;}
    tally();
    const route=routeNow(),index=stepIndex(route),clip=route.steps[index];
    const done=Object.entries(completions[day]||{}).filter(([key,v])=>key.startsWith('du_micro_')&&v?.done);
    const total=done.reduce((a,[,v])=>a+(Number(v.elapsedSeconds)||0),0);
    const marked=progress[route.key+'/'+clip.key]?.size||0;
    id('duMicroTier').textContent='Ступень '+(index+1)+' из '+route.steps.length+(marked?' · дней с отметкой: '+marked:'');
    id('duMicroName').textContent=clip.name;
    id('duMicroGear').textContent=clip.gear;
    id('duMicroNote').textContent=clip.note;
    id('duMicroStart').textContent='Начать · '+minutes+' мин';
    const dayText=done.length?'Записано сегодня: '+done.length+' · '+formatWorkoutTime(total):'Выбери один из трёх навыков';
    id('duMicroStatus').textContent=dayText+(marked>=2&&index<route.steps.length-1?' · Если эта ступень даётся легко, можно посмотреть следующую.':'');
    card.classList.toggle('du-micro-done',done.length>0);
    card.querySelectorAll('[data-micro-min]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.microMin===minutes)));
    goals.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.skill===route.key)));
  }
  function occupied(){
    return !!execState||!!amrapRun||!!fujiRun||!!duPendingSave||window.duCatalogRunner.isActive()||!!document.querySelector('#execScreen.on')||id('duFrontCancel')?.hidden===false;
  }
  async function save(entry,seconds,start,end=null,quality=false){
    if(!Number.isInteger(seconds)||seconds<1||!Number.isFinite(+start))return false;
    const dayKey=isoDate(start),date=localScheduleDate(dayKey),name=entry.clip.name+' · Микрошаг';
    const item={type:'time',exId:entry.clip.id,exName:entry.clip.name,sets:1,time:seconds,microStep:{route:entry.route,step:entry.clip.key,quality:quality===true}};
    const plan={id:entry.id,name,time:String(start.getHours()).padStart(2,'0')+':'+String(start.getMinutes()).padStart(2,'0'),
      days:[date.getDay()],startDate:dayKey,endDate:dayKey,exercises:[item]};
    // Plan and completion are committed together; no separate XP or quality write can block the log.
    if(!await setTrainDone(date,entry.id,true,Math.round(seconds/60*100)/100,[item],seconds,end?+start:undefined,end?+end:undefined,undefined,{plan})
      &&!completions[dayKey]?.[entry.id]?.done)return false;
    renderTrainings();renderWeek();renderMonth();renderStats();draw();
    return true;
  }
  function entry(){const route=routeNow();return {id:'du_micro_'+uid(),route:route.key,clip:route.steps[stepIndex(route)]};}
  function btn(label){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;return b;}
  card.querySelectorAll('[data-micro-min]').forEach(x=>x.addEventListener('click',()=>{draw();minutes=+x.dataset.microMin;draw()}));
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
      meta.textContent=clip.gear; b.append(title,meta);
      b.addEventListener('click',()=>{settings.steps[route.key]=clip.key;persist();choose.close();draw();id('duMicroStart').focus()});
      return b;
    }));
    choose.showModal();
  });
  id('duMicroChooseClose').addEventListener('click',()=>choose.close());
  id('duMicroStart').addEventListener('click',()=>{
    draw();if(occupied()){toast('Сначала заверши открытый таймер');return;}
    const task=entry(),clip=task.clip;
    window.duCatalogStart({id:task.id,name:clip.name,mode:'intervals',rounds:1,prepSeconds:0,
      steps:[{exId:clip.id,name:clip.name,seconds:minutes*60,note:clip.note+' Время включает паузы.'}]},{
      micro:true,microQuality:true,onSave:r=>save(task,r.elapsedSeconds,new Date(r.startedAt),new Date(r.date),r.microQuality)
    });
  });
  id('duMicroMark').addEventListener('click',()=>{
    draw();draft={...entry(),time:new Date()};
    id('duMicroManualTitle').textContent=draft.clip.name+' · вручную';
    id('duMicroManualMin').value=minutes;id('duMicroManualSec').value=0;
    id('duMicroManualQuality').checked=false;error.hidden=true;
    manual.showModal();
  });
  id('duMicroManualClose').addEventListener('click',()=>{if(!writing)manual.close()});
  manual.addEventListener('cancel',e=>{if(writing)e.preventDefault()});
  manual.addEventListener('close',()=>{draft=null;});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(writing||!draft)return;
    const seconds=id('duMicroManualMin').valueAsNumber*60+id('duMicroManualSec').valueAsNumber;
    if(!Number.isInteger(seconds)||seconds<1||seconds>3600){error.textContent='Укажи длительность от 1 секунды до 60 минут.';error.hidden=false;return;}
    writing=button.disabled=id('duMicroManualClose').disabled=id('duMicroManualQuality').disabled=true;error.hidden=true;
    try{
      if(await save(draft,seconds,draft.time,null,id('duMicroManualQuality').checked)){manual.close();return;}
    }catch(e){console.error('Micro-step save',e);}
    finally{writing=button.disabled=id('duMicroManualClose').disabled=id('duMicroManualQuality').disabled=false;}
    error.textContent='Шаг не записался. Введённое время осталось, можно повторить.';error.hidden=false;
  });
  const base=renderHome;
  renderHome=function(...args){const result=base.apply(this,args);draw();return result;};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
  window.addEventListener('pageshow',draw);
  draw();
})();
