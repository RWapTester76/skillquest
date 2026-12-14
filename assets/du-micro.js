(() => {
  'use strict';
  const clips = [
    {id:'fuji_rope_95', name:'Скакалка', note:'Прыгай в удобном темпе, с паузами по необходимости.'},
    {id:'mwmljs66slmwz', name:'Приседания', note:'Сделай несколько спокойных подходов. Отдых входит в окно практики.'},
    {id:'mwmljs66bu619', name:'Отжимания', note:'Выбери посильный вариант и отдыхай между подходами.'},
    {id:'du_fl_active_hang', name:'Активный вис', note:'Короткие попытки с отдыхом. Время задания — не время непрерывного виса.'},
    {id:'du_fl_hollow_hold', name:'Лодочка на спине', note:'Чередуй короткие удержания и паузы.'},
    {id:'du_atlas_headstand', name:'Стойка на голове', note:'Только если движение уже знакомо и подходит тебе. Короткие попытки с паузами; не стой непрерывно до сигнала.', optional:true}
  ];
  const id = name => document.getElementById(name);
  const card = id('duMicro');
  const manual = id('duMicroManual');
  const choose = id('duMicroChoose');
  const form = id('duMicroForm');
  const button = id('duMicroCommit');
  const error = id('duMicroError');
  let day='', clip=clips[0], minutes=3, draft=null, writing=false;
  const today = () => isoDate(new Date());
  function draw(){
    const now=today();
    if(day!==now){
      day=now;
      const rotation=clips.filter(x=>!x.optional);
      const number=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
      clip=rotation[number%rotation.length];minutes=3;
    }
    const names=Object.entries(completions[day]||{}).filter(([key,v])=>key.startsWith('du_micro_')&&v?.done);
    const total=names.reduce((acc,[,v])=>acc+(Number(v.elapsedSeconds)||0),0);
    id('duMicroName').textContent=clip.name;
    id('duMicroNote').textContent=clip.note;
    id('duMicroStart').textContent='Начать · '+minutes+' мин';
    id('duMicroStatus').textContent=names.length?'Шаг дня засчитан · '+formatWorkoutTime(total):'Каждый шаг имеет значение';
    card.classList.toggle('du-micro-done',names.length>0);
    card.querySelectorAll('[data-micro-min]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.microMin===minutes)));
  }
  function occupied(){
    return !!execState||!!amrapRun||!!fujiRun||!!duPendingSave||window.duCatalogRunner.isActive()||!!document.querySelector('#execScreen.on');
  }
  async function save(entry, seconds, start, end=null){
    if(!Number.isInteger(seconds)||seconds<1||!Number.isFinite(+start)) return false;
    const dayKey=isoDate(start), date=localScheduleDate(dayKey), name=entry.clip.name+' · Микрошаг';
    const item={type:'time',exId:entry.clip.id,exName:entry.clip.name,sets:1,time:seconds};
    const plan={id:entry.id,name,time:String(start.getHours()).padStart(2,'0')+':'+String(start.getMinutes()).padStart(2,'0'),
      days:[date.getDay()],startDate:dayKey,endDate:dayKey,exercises:[item]};
    // Plan and completion are committed together; no separate XP write can block the log.
    if(!await setTrainDone(date,entry.id,true,Math.round(seconds/60*100)/100,[item],seconds,end?+start:undefined,end?+end:undefined,undefined,{plan})
      && !completions[dayKey]?.[entry.id]?.done) return false;
    renderTrainings();renderWeek();renderMonth();renderStats();draw();
    return true;
  }
  card.querySelectorAll('[data-micro-min]').forEach(x=>x.addEventListener('click',()=>{draw();minutes=+x.dataset.microMin;draw()}));
  for (const option of clips){
    const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=option.name;
    b.addEventListener('click',()=>{draw();clip=option;choose.close();draw();id('duMicroStart').focus()});
    id('duMicroChoices').append(b);
  }
  id('duMicroReplace').addEventListener('click',()=>{draw();choose.showModal()});
  id('duMicroChooseClose').addEventListener('click',()=>choose.close());
  id('duMicroStart').addEventListener('click',()=>{
    draw();
    if(occupied()){toast('Сначала заверши открытый таймер');return;}
    const entry={id:'du_micro_'+uid(),clip};
    window.duCatalogStart({id:entry.id,name:clip.name,mode:'intervals',rounds:1,prepSeconds:0,
      steps:[{exId:clip.id,name:clip.name,seconds:minutes*60,note:clip.note}]},{
      micro:true,onSave:r=>save(entry,r.elapsedSeconds,new Date(r.startedAt),new Date(r.date))
    });
  });
  id('duMicroMark').addEventListener('click',()=>{
    draw();
    draft={id:'du_micro_'+uid(),clip,time:new Date()};
    id('duMicroManualTitle').textContent=clip.name+' · запись вручную';
    id('duMicroManualMin').value=minutes;
    id('duMicroManualSec').value=0;
    error.hidden=true;
    manual.showModal();
  });
  id('duMicroManualClose').addEventListener('click',()=>{if(!writing)manual.close()});
  manual.addEventListener('cancel',e=>{if(writing)e.preventDefault()});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(writing||!draft)return;
    const seconds=id('duMicroManualMin').valueAsNumber*60+id('duMicroManualSec').valueAsNumber;
    if(!Number.isInteger(seconds)||seconds<1||seconds>3600){error.textContent='Укажи длительность от 1 секунды до 60 минут.';error.hidden=false;return;}
    writing=button.disabled=id('duMicroManualClose').disabled=true;error.hidden=true;
    try{
      // The manual date/time is when you logged today’s step, not an invented starting time.
      if(await save(draft,seconds,draft.time)){manual.close();return;}
    }catch(e){console.error('Micro-step save',e);}
    finally{writing=button.disabled=id('duMicroManualClose').disabled=false;}
    error.textContent='Шаг не записался. Введённое время осталось, можно повторить.';error.hidden=false;
  });
  const base=renderHome;
  renderHome=function(...args){const result=base.apply(this,args);draw();return result;};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
  window.addEventListener('pageshow',draw);
  draw();
})();
