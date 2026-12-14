(() => {
  'use strict';
  const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
  let serial=0,panelActive=null;
  // Same stage, clock and controls for any future timer. The adapter owns timing and storage.
  function create({title,kicker,onClose}){
    const d=node('dialog','du-timer-sheet');
    const bar=node('header','du-ts-bar'), names=node('div','du-ts-names');
    const name=node('h2','',title);name.id='duTimerSheetTitle'+(++serial);
    d.setAttribute('aria-labelledby',name.id);
    names.append(node('p','du-ts-kicker',kicker),name);
    const close=node('button','btn du-ts-close','×');close.type='button';close.setAttribute('aria-label','Свернуть таймер');close.title='Свернуть таймер';
    close.addEventListener('click',()=>d.close());bar.append(names,close);
    const stage=node('section','du-ts-stage');
    const phase=node('span','du-ts-phase');phase.setAttribute('role','status');
    const clock=node('strong','du-ts-clock','00:00');clock.setAttribute('role','timer');
    const info=node('p','du-ts-info');
    stage.append(phase,clock,info);
    const fields=node('div','du-ts-fields'), actions=node('div','du-ts-actions');
    const feedback=node('p','du-ts-feedback');feedback.setAttribute('role','status');
    d.append(bar,stage,fields,actions,feedback);
    d.addEventListener('close',()=>{d.remove();onClose?.();},{once:true});
    function render({kind,label,time,hint}){
      stage.dataset.phase=kind;
      if(phase.textContent!==label)phase.textContent=label;
      if(clock.textContent!==time)clock.textContent=time;
      if(info.textContent!==hint)info.textContent=hint;
    }
    function open(){document.body.append(d);try{d.showModal();return true;}catch(_){d.remove();return false;}}
    return {element:d,fields,actions,feedback,close,render,open};
  }
  window.duTimerSheet=Object.freeze({create});

  function openPersonal(id){
    if(panelActive)return;
    const day=dailyDate(),lookup=()=>dailyState.days[day]?.tasks.find(t=>t.id===id);
    const first=lookup();
    if(!first||first.done||first.unit!=='seconds')return;
    if(window.duCatalogRunner?.isActive()||document.querySelector('#execScreen.on')||document.getElementById('duFrontCancel')?.hidden===false){
      toast('Сначала заверши открытый таймер');return;
    }
    try{if(duDailyAudio(first))fujiUnlock();}catch(_){}
    let tick,locked=false,disposed=false,sound=duDailyAudio(first),wake=null,wakeRequested=false,finishedExternally=false,wakeWanted=false;
    const ui=create({title:first.name,kicker:'Мои задания',onClose(){
      disposed=true;clearInterval(tick);document.removeEventListener('visibilitychange',draw);
      dropWake();if(panelActive===ui)panelActive=null;
    }});
    function button(label,fn,primary=false){
      const b=node('button',primary?'btn btn-primary':'btn',label);b.type='button';b.addEventListener('click',fn);return b;
    }
    function say(text){ui.feedback.textContent=text;}
    const prepLabel=node('label','du-ts-prep','Подготовка');
    const prep=node('select','field-input');
    for(const seconds of [0,5,10,15]){
      const option=node('option','',seconds===0?'Без подготовки':seconds+' с');option.value=String(seconds);prep.append(option);
    }
    prep.value='10';prepLabel.append(prep);
    const speaker=button('Звук включён',async()=>{
      if(locked)return;
      const next=!sound;
      if(next){try{fujiUnlock();}catch(_){}}
      if(lookup()?.timer && !await setDailyTimerSound(id,next)){
        say('Не удалось изменить звук.');return;
      }
      sound=next;
      if(next)duDailyTaskSignal('resume');
      draw();
    });
    ui.fields.append(prepLabel,speaker);
    const main=button('Начать',async()=>{
      if(locked||finishedExternally)return;
      const t=lookup();if(!t||t.done)return;
      const phase=dailyTaskClock(t).phase;
      say('');locked=true;draw();
      try{
        if(phase==='finished'){
          if(await completeDailyTask(id)){ui.element.close();return;}
          say('Результат не сохранился. Можно повторить.');
        }else if(!await toggleDailyTimer(id,false,{prep:Number(prep.value),sound})){
          say('Таймер не удалось сохранить. Попробуй ещё раз.');
        }
      }finally{locked=false;if(!disposed)draw();}
    },true);
    const reset=button('Сбросить',async()=>{
      if(locked||!confirm('Сбросить отсчёт? Задание останется незасчитанным.'))return;
      say('');locked=true;draw();
      try{if(!await toggleDailyTimer(id,true))say('Сброс не сохранился.');}
      finally{locked=false;if(!disposed)draw();}
    });
    const fold=button('Свернуть',()=>ui.element.close());
    ui.actions.append(main,reset,fold);

    function dropWake(){
      if(wake){const held=wake;wake=null;held.release().catch(()=>{});}
    }
    function keepAwake(active){
      wakeWanted=active&&!document.hidden;
      if(!wakeWanted){dropWake();return;}
      if(wake||wakeRequested||!navigator.wakeLock)return;
      wakeRequested=true;
      navigator.wakeLock.request('screen').then(lock=>{
        if(disposed||!wakeWanted||document.hidden||!ui.element.open){lock.release().catch(()=>{});return;}
        wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null;},{once:true});
      }).catch(()=>{}).finally(()=>{wakeRequested=false;});
    }
    function draw(){
      if(disposed)return;
      const t=lookup();
      const elapsedDay=dailyDate()!==day;
      if(elapsedDay||!t||t.done){
        finishedExternally=true;
        ui.render({kind:'done',label:t?.done?'Уже засчитано':'Задание недоступно',time:'—',hint:elapsedDay?'Начался новый день. Открой задание на сегодня.':''});
        main.hidden=reset.hidden=speaker.hidden=prepLabel.hidden=true;
        fold.textContent='Закрыть';keepAwake(false);return;
      }
      const c=dailyTaskClock(t),ready=c.phase==='ready',done=c.phase==='finished';
      const kind=c.paused?'pause':({ready:'ready',prep:'prep',switch:'rest',finished:'done'}[c.phase]||'work');
      const labels={ready:'Готов к старту',prep:'Подготовка',rest:'Смена стороны',done:'Готово',pause:'Пауза',work:'Работа'};
      const hints={ready:dailyTaskDose(t),prep:'Займи исходное положение. Дождись сигнала старта.',rest:'Подготовь вторую сторону.',
        done:'Отсчёт закончен. Сохрани, если выполнил задание.',pause:c.label,work:dailyTaskTwoSides(t)?c.label:'Можно свернуть и вернуться из «Моих заданий».'};
      ui.render({kind,label:labels[kind],time:done?fmt(Number(t.target)*(dailyTaskTwoSides(t)?2:1)):fmt(c.left),hint:hints[kind]});
      prepLabel.hidden=!ready;prep.disabled=locked;
      speaker.hidden=done;speaker.disabled=locked;
      const soundLabel=sound?'Звук включён':'Звук выключен';
      if(speaker.textContent!==soundLabel)speaker.textContent=soundLabel;
      speaker.setAttribute('aria-pressed',String(sound));
      const buttonLabel=ready?'Начать':done?'Засчитать':c.paused?'Продолжить':'Пауза';
      if(main.textContent!==buttonLabel)main.textContent=buttonLabel;
      main.disabled=locked;
      reset.hidden=ready;reset.disabled=locked;
      fold.hidden=ready;
      ui.close.disabled=locked;fold.disabled=locked;
      keepAwake(!ready&&!done&&!c.paused);
    }
    ui.element.addEventListener('cancel',e=>{if(locked)e.preventDefault();});
    if(!ui.open())return;
    panelActive=ui;
    document.addEventListener('visibilitychange',draw);
    draw();tick=setInterval(draw,225);
  }
  window.duOpenPersonalTimer=openPersonal;
})();
