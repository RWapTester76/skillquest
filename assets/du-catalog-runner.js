/* Redline workout runner. Clock and state are isolated from the legacy timers. */
(() => {
  'use strict';
  const modes = new Set(['rounds','forTime','amrap','emom','intervals','strength']);
  const modeName = {rounds:'На круги',forTime:'На время',amrap:'AMRAP',emom:'EMOM',intervals:'Интервалы',strength:'Подходы'};
  const n = (v, min=0, max=86400) => Math.min(max,Math.max(min,Number.isFinite(Number(v)) ? Math.floor(Number(v)) : 0));
  const fmt = s => {
    s=n(Math.ceil(s),0,10000000);
    const m=Math.floor(s/60);
    return m<60 ? `${String(m).padStart(2,'0')}:${String(s%60).padStart(2,'0')}` :
       `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  };
  function create(plan, clock=()=>performance.now(), cue=()=>{}) {
    if(!plan || !modes.has(plan.mode) || !Array.isArray(plan.steps) || !plan.steps.length) throw Error('У комплекса нет рабочей схемы.');
    const {mode}=plan;
    const pre=Array.isArray(plan.preSteps)?plan.preSteps:[], post=Array.isArray(plan.postSteps)?plan.postSteps:[];
    let segment=pre.length?'pre':'main';
    const preset=Array.isArray(plan.roundsSteps)&&plan.roundsSteps.length ? plan.roundsSteps : null;
    const cap=n(plan.seconds);
    const fixedRounds=preset?.length || n(plan.rounds,1,1000);
    const period=n(plan.intervalSeconds ?? 60,1,3600);
    const emomRounds=cap ? Math.ceil(cap/period) : fixedRounds;
    const goal=mode==='amrap' || (plan.repeatPattern && cap) ? Infinity : mode==='emom' ? emomRounds : fixedRounds;
    const limit=mode==='emom' ? (cap || goal*period) : cap;
    if(mode==='amrap'&&!limit) throw Error('Для AMRAP нужна длительность.');
    const prep=n(plan.prepSeconds??10,0,180);
    let begun=clock(), frozen=null, round=0, stepIndex=0, full=0, missed=0, phase=prep?'prep':'work';
    let phaseSerial=0, phaseAt=begun, nextAt=prep ? begun+prep*1000 : null, activeAt=begun+prep*1000;
    let finishedAt=null, finishedDate=null, sets=[], laps=[], lastRoundAt=null, startedAt=null;
    const row=()=>segment==='pre'?pre:segment==='post'?post:preset ? (preset[round % preset.length] || []) : plan.steps;
    const current=()=>row()[stepIndex];
    const timed=step=>n(step?.seconds,0,3600)>0 && step?.auto!==false;
    const vclock=()=>frozen ?? clock();
    const emomEnd=()=>activeAt+(round+1)*period*1000;
    const endLimit=()=>limit && activeAt+limit*1000;
    const signal=key=>{try{cue(key)}catch(_){}};
    function phaseTo(value, at, until=null, sound=null) {
      phase=value;phaseSerial++; phaseAt=at; nextAt=until;
      if(sound) signal(sound);
    }
    function startStep(at, sound=null) {
      if(!current()) return finish(at);
      phaseTo('work',at,timed(current()) ? at+n(current().seconds)*1000 : null,sound);
    }
    function begin(at) {startedAt=Date.now()-Math.max(0,clock()-at);lastRoundAt=at;startStep(at,'start');}
    function finish(at) {
      if(phase==='summary')return false;
      finishedAt=Math.max(activeAt,at); finishedDate=new Date(Date.now()-Math.max(0,clock()-at)).toISOString(); frozen=null;
      phaseTo('summary',finishedAt,null,'finish');
      return true;
    }
    function advance(at, reps, exactSeconds) {
      const item=current();
      if(!item||phase!=='work')return false;
      const elapsed=exactSeconds ?? Math.floor(Math.max(0,at-phaseAt)/1000);
      sets.push({exId:item.exId,name:item.name,reps,seconds:elapsed,meters:Math.max(0,Math.min(50000,Number(item.meters)||0)),side:item.side||null});
      const rest=n(item.restSeconds ?? (mode==='intervals'?plan.restSeconds:0),0,600);
      const roundRest=n(plan.roundRestSeconds ?? (mode!=='intervals'?plan.restSeconds:0),0,600);
      stepIndex++;
      if(stepIndex>=row().length) {
        if(segment==='pre'){
          segment='main';stepIndex=0;lastRoundAt=at;startStep(at);return true;
        }
        if(segment==='post')return finish(at);
        full++;laps.push(Math.max(0,Math.floor((at-lastRoundAt)/1000)));lastRoundAt=at;
        if(mode==='emom') {
          phaseTo('emomRest',at,emomEnd(),'rest');
          return true;
        }
        round++;
        stepIndex=0;
        if(round>=goal){if(!post.length)return finish(at);segment='post';startStep(at);return true;}
        const t=Math.max(rest,roundRest);
        if(t) phaseTo('rest',at,at+t*1000,'rest');
        else startStep(at);
      } else if(rest&&mode!=='emom') {
        phaseTo('rest',at,at+rest*1000,'rest');
      } else {
        startStep(at);
      }
      return true;
    }
    function pump(at=vclock()) {
      if(phase==='summary'||frozen!==null)return;
      // Absolute boundaries keep elapsed time and interval transitions correct after throttling.
      for(let j=0;j<10001&&phase!=='summary';j++) {
        if(phase==='prep'){
          if(at<nextAt)break;
          begin(nextAt);continue;
        }
        const capAt=endLimit()||Infinity;
        const minuteAt=mode==='emom'?emomEnd():Infinity;
        const workAt=nextAt??Infinity;
        const edge=Math.min(capAt,minuteAt,workAt);
        if(at<edge)break;
        if(phase==='work' && workAt===edge && timed(current())){
          advance(edge,n(current().reps,0,9999),n(current().seconds));
          if(edge===capAt && phase!=='summary')finish(edge);
        } else if(edge===capAt){
          if(mode==='emom'&&phase!=='emomRest')missed++;
          finish(edge);
        } else if(mode==='emom'&&edge===minuteAt){
          if(phase!=='emomRest')missed++;
          round++;stepIndex=0;
          if(round>=goal)finish(edge);else startStep(edge,'start');
        } else if(phase==='rest'){
          if(stepIndex===0 && segment==='main')lastRoundAt=edge;
          startStep(edge,'start');
        } else break;
      }
    }
    function confirm(value) {
      const at=vclock();pump(at);
      if(frozen!==null||phase!=='work')return false;
      const item=current();
      const entered=typeof value==='number'?value:Number(value);
      if(item.maxReps&&(value===''||value==null||!Number.isInteger(entered)||entered<0||entered>9999))return false;
      if(value!=null&&value!==''&&(!Number.isInteger(entered)||entered<0||entered>9999))return false;
      const reps=value===''||value==null ? n(item.reps,0,9999) : entered;
      return advance(at,reps);
    }
    function pause() {
      if(phase==='summary')return false;
      if(frozen!==null){
        const dt=Math.max(0,clock()-frozen);frozen=null;
        begun+=dt;phaseAt+=dt;activeAt+=dt;if(lastRoundAt!==null)lastRoundAt+=dt;
        if(nextAt!==null)nextAt+=dt;
      }else{
        const at=clock();pump(at);
        if(phase==='summary')return false;
        frozen=at;
      }
      return true;
    }
    function snapshot() {
      const at=finishedAt??vclock();
      const edge=phase==='prep' ? nextAt : Math.min(nextAt??Infinity,endLimit()||Infinity,mode==='emom'?emomEnd():Infinity);
      return {segment,sequence:row(),phase,phaseSerial,round:round+1,index:stepIndex,item:current(),rounds:full,goal,missed,paused:frozen!==null,betweenRounds:phase==='rest'&&segment==='main'&&stepIndex===0,
        elapsed:Math.max(0,Math.floor((at-activeAt)/1000)),left:Number.isFinite(edge)?Math.max(0,(edge-at)/1000):null,
        totalLeft:limit?Math.max(0,(activeAt+limit-Math.max(activeAt,at))/1000):null};
    }
    function result() {
      const data=snapshot(), by=new Map();
      for(const row of sets){
        const key=row.exId||row.name;
        const value=by.get(key)||{exId:row.exId,name:row.name,sets:0,reps:0,seconds:0,meters:0};
        value.sets++;value.reps+=row.reps;value.seconds+=row.seconds;value.meters+=row.meters;
        by.set(key,value);
      }
      return {id:plan.id,name:plan.name,mode,date:finishedDate || new Date().toISOString(),startedAt:startedAt===null?null:new Date(startedAt).toISOString(),startedAtMs:startedAt,seconds:data.elapsed,elapsedSeconds:data.elapsed,rounds:full,missedRounds:missed,laps:laps.slice(),
        reps:sets.reduce((sum,row)=>sum+row.reps,0),meters:sets.reduce((sum,row)=>sum+row.meters,0),sets:sets.map(x=>({...x})),exerciseStats:[...by.values()]};
    }
    if(!prep)begin(begun);
    return {pump,confirm,pause,snapshot,result,finish:()=>{const at=vclock();pump(at);return finish(at);}};
  }
  let live=null;
  function enableStyle(){
    if(document.getElementById('du-catalog-runner-css'))return;
    const style=document.createElement('style');style.id='du-catalog-runner-css';
    style.textContent=`
.ducr{width:min(100%,36rem);max-width:100%;height:auto;max-height:calc(100dvh - 20px);padding:0;margin:auto;background:var(--card,#121216);color:var(--txt,#f4f4f5);border:1px solid var(--line,#34343b);border-radius:18px;overscroll-behavior:contain}
.ducr::backdrop{background:#000b}
.ducr-shell{padding:clamp(14px,4vw,25px);padding-bottom:max(18px,env(safe-area-inset-bottom))}
.ducr-top{display:flex;gap:12px;justify-content:space-between;align-items:flex-start}
.ducr-top h2,.ducr-body h3{margin:0;line-height:1.18}
.ducr-eyebrow{font-size:.72rem;color:var(--acc,#f72950);font-weight:850;letter-spacing:.08em;text-transform:uppercase}
.ducr-dim{color:var(--txt-dim,#bbb);font-size:.9rem}
.ducr-clock{font:850 clamp(2.4rem,14vw,5.25rem)/1 system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.06em;margin:.35em 0 .1em;color:var(--acc,#f72950)}
.ducr-split{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap}
.ducr-body{margin:14px 0;padding:14px;border:1px solid var(--line,#34343b);border-radius:14px;background:var(--bg,#1c1c24)}
.ducr-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:8px;margin-top:12px}
.ducr button,.ducr input{min-height:44px}
.ducr input{font-size:16px;box-sizing:border-box;width:100%;border:1px solid var(--line,#34343b);border-radius:9px;padding:8px;background:var(--card,#121216);color:inherit}
.ducr label{display:block;margin-top:10px}
.ducr-result{margin:0;padding:0;list-style:none}
.ducr-result li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line,#34343b)}
.ducr-result li:last-child{border:0}
.ducr [hidden]{display:none!important}
`;document.head.append(style);
  }
  const el=(tag,cls='',text='')=>{
    const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;
  };
  function launch(plan, options={}) {
    if(live)return false;
    enableStyle();
    const sounds=options.sound ?? (()=>{try{return store.get('execTimerOptions',{}).sound!==false}catch(_){return true}})();
    if(sounds){try{if(typeof fujiUnlock==='function')fujiUnlock()}catch(_){}}
    const engine=create({...plan,prepSeconds:duPrepSeconds(plan.prepSeconds)},()=>performance.now(),key=>{if(sounds&&typeof fujiCue==='function')fujiCue(key)});
    if(sounds)fujiCue('prep');
    const d=el('dialog','ducr');d.setAttribute('aria-label',options.micro?'Таймер микрошага':'Таймер комплекса');
    const shell=el('div','ducr-shell'), head=el('header','ducr-top'), headers=el('div'), label=el('div','ducr-eyebrow',options.micro?'Микрошаг дня':modeName[plan.mode]);
    const title=el('h2','',plan.name), close=el('button','btn','✕');close.type='button';close.setAttribute('aria-label','Закрыть таймер');
    headers.append(label,title);head.append(headers,close);
    const big=el('div','ducr-clock'), stats=el('div','ducr-split ducr-dim'), elapsed=el('span'), sub=el('span'), rounds=el('p','ducr-dim');
    stats.append(elapsed,sub);
    const content=el('section','ducr-body'), notice=el('p','ducr-dim');notice.hidden=true;notice.setAttribute('role','status');
    const phaseLine=el('div','ducr-eyebrow'), stepTitle=el('h3'), dose=el('p'), hint=el('p','ducr-dim');
    const field=el('label','ducr-dim','Повторения'), reps=el('input');reps.type='number';reps.min='0';reps.max='9999';reps.step='1';reps.inputMode='numeric';field.append(reps);
    const rlist=el('ul','ducr-result');rlist.hidden=true;
    const qualityLabel=el('label','du-micro-quality'), quality=el('input');quality.type='checkbox';
    qualityLabel.hidden=true;
    if(options.micro&&options.microQuality){
      qualityLabel.append(quality,document.createTextNode('Движения были под контролем и без боли'));
    }
    content.append(phaseLine,stepTitle,dose,hint,field,rlist);
    if(options.micro&&options.microQuality)content.append(qualityLabel);
    if(options.micro&&options.microDetail&&typeof window.duMicroArt?.render==='function'){
      const preview=el('details','ducr-micro-technique'),previewBody=el('div');
      preview.append(el('summary','','Техника'),previewBody);
      try{window.duMicroArt.render(previewBody,options.microDetail);content.append(preview);}
      catch(e){console.error('Micro-step art',e);}
    }
    const controls=el('div','ducr-actions');
    function btn(text,fn,primary=false){
      const b=el('button',primary?'btn btn-primary':'btn',text);b.type='button';b.addEventListener('click',fn);controls.append(b);return b;
    }
    function dismiss(){if(!live)return;clearInterval(live.timer);live=null;d.close?.();d.remove();}
    let saving=false;
    function abandon(){if(!saving&&confirm('Закрыть без сохранения результата и XP?')){if(sounds)duStopCues();dismiss();}}
    close.addEventListener('click',abandon);
    d.addEventListener('cancel',e=>{e.preventDefault();abandon();});
    const stepOK=btn('Готово',()=>{if(!engine.confirm(field.hidden?null:reps.value)){
      if(engine.snapshot().phase==='work'&&!engine.snapshot().paused){notice.hidden=false;notice.textContent='Укажи целое число повторений от 0 до 9999.';}
      update();return;
    }notice.hidden=true;update();},true);
    const pause=btn('Пауза',()=>{if(engine.pause()&&sounds&&engine.snapshot().paused)duStopCues();update();});
    const end=btn(options.micro?'Закончить':'К итогам',()=>{if(options.micro&&engine.snapshot().phase==='work'){if(engine.snapshot().paused)engine.pause();engine.confirm(null);}engine.finish();update();});
    const save=btn('Сохранить результат',async()=>{
      if(save.disabled)return;
      save.disabled=true;saving=true;
      try{
        const result=engine.result();
        if(options.micro&&options.microQuality)result.microQuality=quality.checked;
        if(options.calendarId)result.calendarId=options.calendarId;
        if(options.calendarDate)result.calendarDate=options.calendarDate;
        const ok=typeof options.onSave==='function' && await options.onSave(result)!==false;
        if(ok){dismiss();return;}
      }catch(err){console.error(err)}
      save.disabled=false;saving=false;notice.hidden=false;notice.textContent='Не удалось сохранить результат. Он остаётся на экране — можно повторить.';
    },true);
    const discard=btn('Закрыть без записи',abandon);
    let previous='';
    const voiceCounter={};
    function update(){
      engine.pump();
      const z=engine.snapshot(), it=z.item, summary=z.phase==='summary';
      if(sounds&&!summary&&!z.paused&&z.left!==null)duCountOnce(voiceCounter,Math.ceil(z.left),String(z.phaseSerial));
      big.textContent=fmt(z.left??z.elapsed);
      elapsed.textContent='Общее время · '+fmt(z.elapsed);
      sub.textContent=z.totalLeft===null?'':'До конца · '+fmt(z.totalLeft);
      rounds.hidden=!!options.micro;
      rounds.textContent=(summary?'':'Круг '+Math.min(z.round,z.goal)+(Number.isFinite(z.goal)?' / '+z.goal:'')+' · ')+(summary?'Завершено кругов: ':'готово: ')+z.rounds+(z.missed?' · пропущено: '+z.missed:'');
      pause.textContent=z.paused?'Продолжить':'Пауза';
      pause.hidden=summary||!!(options.micro&&options.microSingleHold);
      end.hidden=summary||!!(options.micro&&options.microSingleHold&&z.phase==='prep');
      save.hidden=discard.hidden=!summary;
      qualityLabel.hidden=!summary;
      stepOK.hidden=!!options.micro||z.phase!=='work';stepOK.disabled=z.paused;
      const roundPrep=z.betweenRounds&&z.left!==null&&z.left<=3;
      const sig=[z.segment,z.phase,z.round,z.index,roundPrep].join(':');
      if(sig!==previous){
        previous=sig;
        if(!options.micro&&window.duMovementOrder){
          shell.querySelector('.du45-sequence')?.remove();
          if(!summary){
            const steps=z.sequence;
            controls.before(window.duMovementOrder(engine,steps,z.phase==='emomRest'?-1:z.index));
          }
        }
        phaseLine.textContent=roundPrep?'Подготовка':{prep:'Подготовка',rest:'Отдых',emomRest:'До следующей минуты',work:'Задание',summary:'Итоги'}[z.phase];
        stepTitle.textContent=summary?(options.micro?'Итог микрошага':'Тренировка завершена'):(z.phase==='prep'||roundPrep)?'Приготовься':z.phase==='work'?(it?.name||'Упражнение'):'Восстанови дыхание';
        dose.textContent=summary ? (options.micro?fmt(z.elapsed):(engine.result().reps+' повт.'+(engine.result().meters?' · '+engine.result().meters.toLocaleString('ru',{maximumFractionDigits:2})+' м':''))):
          z.phase!=='work'?'':[it?.maxReps?'по факту':it?.reps!=null?it.reps+' повт.':'',it?.meters?(it.feet ? it.feet+' ft / ' : '')+it.meters.toLocaleString('ru',{maximumFractionDigits:2})+' м':'',it?.seconds?(options.micro?fmt(it.seconds):it.seconds+' с'):'',it?.side==='left'||it?.side==='L'?'левая':it?.side==='right'||it?.side==='R'?'правая':it?.side||''].filter(Boolean).join(' · ');
        hint.textContent=z.phase==='work'?(it?.note||''):z.betweenRounds?'Следующий круг начнётся автоматически.':'';
        field.hidden=z.phase!=='work'||!(it?.maxReps||it?.reps!=null);
        reps.value=it?.maxReps?'':(it?.reps??'');reps.disabled=z.paused;
        stepOK.textContent=it?.meters?'Дистанция пройдена':it?.seconds?'Закончить этап':'Готово';
        if(summary){
          const res=engine.result();save.disabled=!res.sets.length||(options.micro&&res.elapsedSeconds<1);
          rlist.hidden=!!options.micro||!res.exerciseStats.length;
          rlist.replaceChildren(...res.exerciseStats.map(r=>{
            const li=el('li');li.append(el('span','',r.name),el('b','',[r.reps?r.reps+' повт.':'',r.meters?r.meters.toLocaleString('ru',{maximumFractionDigits:2})+' м':'',r.seconds?r.seconds+' с':''].filter(Boolean).join(' · ')||r.sets+' эт.'));return li;
          }));
          if(save.disabled){notice.hidden=false;notice.textContent=options.micro?'Нет времени для записи.':'Нет выполненных этапов для записи.';}
        }else rlist.hidden=true;
      }
      reps.disabled=z.paused;
    }
    reps.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!stepOK.disabled)stepOK.click();}});
    shell.append(head,big,stats,rounds,content,controls,notice);d.append(shell);document.body.append(d);
    live={engine,timer:0};
    try{d.showModal();}catch(err){live=null;d.remove();throw err;}
    update();live.timer=setInterval(update,125);
    return true;
  }
  window.duCatalogRunner=Object.freeze({create,formatTime:fmt,isActive:()=>!!live});
  window.duCatalogStart=launch;
})();
