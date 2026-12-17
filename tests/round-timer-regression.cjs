// Run from the repository root: node tests/round-timer-regression.cjs
// Simulated clocks and stub DOM/audio; this is not a browser or hardware audio test.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function manualScenario(src,record,kind){
const run=Function('kind',`let now=100000, callbacks=new Map(),seq=0,cues=[],vibes=[],clockStart=null,finished=null;
const Date={now:()=>now},window={innerHeight:800},navigator={vibrate:a=>vibes.push(a)},elements={},on={};
const docEl=id=>elements[id]??(elements[id]={innerHTML:'',textContent:'',value:''});
const document={getElementById:docEl,querySelector:s=>docEl(s),addEventListener:(k,fn)=>on[k]=fn,hidden:false};
const setInterval=fn=>{callbacks.set(++seq,fn);return seq},clearInterval=id=>callbacks.delete(id);
const fmt=s=>String(s), escapeHtml=s=>s, duPrepSeconds=()=>10, fujiUnlock=()=>{}, execTimerCue=k=>{if(execState.timerOptions.sound)cues.push(k)},duCountdownTone=n=>cues.push('count'+n),confirm=()=>true;
const item={manualCircuit:true,type:'rounds',targetRounds:kind==='single'?1:2,restSeconds:60,blockExMapped:[{exId:'e',exName:'Exercise',reps:10}]};
let execState={exercises:[item],currentIndex:0,currentRounds:0,timerOptions:{sound:kind!=='muted',vibration:true},roundTimer:null,laps:[],setLog:[],completed:[]};
let exercises=[],isBronsonPlan=()=>true,renderExecScreen=()=>{},finishActiveWorkout=()=>{},finishExecution=at=>{execState.summary=true;finished=at;execTimerCue('finish')},closeExecScreen=()=>{execState=null},fujiNormalResult=()=>({laps:execState.laps,rounds:execState.completed.reduce((a,b)=>a+b.rounds,0)}),fujiSummary=()=>'',fujiDetail=()=>{},fujiLaunch=()=>{};
function startWorkoutClock(){clockStart=now;}
function stepExecExercise(at){finishExecution(at);}
`+record+'\n'+src+`
const check=(v,msg)=>{if(!v)throw Error(kind+': '+msg)};
const tick=t=>{now=t;for(const cb of [...callbacks.values()])cb()};
renderExecScreen();window.du45StartPrep();tick(107000);tick(108000);tick(109000);tick(110000);check(execState.bronsonCircuit.phase==='work','initial start');tick(370000);window.du45CompleteRound();check(execState.laps[0]===260,'first lap');
if(kind==='single'){check(execState.summary&&callbacks.size===0,'no last rest');return;}
check(execState.bronsonCircuit.phase==='rest','rest');check(!docEl('execFooter').innerHTML.includes('Начать круг'),'no manual start');
if(kind==='early'){window.du45FinishEarly();check(execState.summary&&execState.bronsonWorkSeconds===260&&execState.completed[0].rounds===1&&callbacks.size===0,'early finish');return;}
if(kind==='close'){closeExecScreen();check(callbacks.size===0,'close clears timer');return;}
if(kind==='late'){now=435000;on.visibilitychange();check(execState.bronsonCircuit.phase==='work'&&execState.bronsonCircuit.workStartedAt===430000,'late resume uses deadline');}
else{tick(427000);tick(427100);tick(428000);tick(429000);check(docEl('#execBody .du45-pill').textContent==='Подготовка','prep UI');tick(430000);tick(430100);}
check(execState.bronsonCircuit.phase==='work','automatic work');check(execState.bronsonCircuit.workStartedAt===430000,'deadline');tick(690000);window.du45CompleteRound();check(execState.summary&&finished===690000,'finish');check(callbacks.size===0,'clear');check(execState.bronsonWorkSeconds===520&&execState.bronsonLaps.join()==='260,260','stats');check(execState.setLog[0].reps===20&&execState.completed[0].rounds===2,'record');if(kind==='normal')check(cues.join()==='prep,count3,count2,count1,start,rest,count3,count2,count1,start,finish','cue sequence '+cues.join());if(kind==='muted')check(cues.length===0,'muted countdown');window.du45CompleteRound();check(execState.completed.length===1,'duplicate finish');
return true;`);
return run(kind);
}
function runCatalog(create,plans){
 let cases=0,transitions=0;
 const a=(v,m)=>{if(!v)throw Error(m)};
 for(const p of plans.filter(p=>p.mode!=='native')){
  for(const preset of [{},...(p.presets||[])]){
   let now=0,cues=[],count=0;
   const e=create({...p,...preset},()=>now,k=>cues.push(k));
   while(e.snapshot().phase!=='summary'&&count++<20000){
    const z=e.snapshot();
    if(z.phase==='work'&&z.left===null){now+=4000;e.confirm(z.item?.maxReps?5:null)}
    else if(z.phase==='work'&&z.item?.maxReps){now+=Math.min(4000,z.left*1000);e.confirm(5)}
    else if(z.phase==='work'&&z.item?.seconds&&z.item.auto!==false){now+=Math.max(1,z.left*1000);e.pump()}
    else if(z.phase==='work'){now+=Math.min(4000,z.left*1000);if(z.left<=4)e.pump();else e.confirm(null)}
    else if(z.betweenRounds){
     transitions++;now+=Math.max(0,z.left*1000-3000);e.pump();const last=e.snapshot();
     a(last.phase==='rest'&&last.betweenRounds&&last.left<=3,p.name+' prep');
     now+=last.left*1000;e.pump();const next=e.snapshot();
     a(next.phase==='summary'||(next.phase==='work'&&next.round===z.round),p.name+' transition');
    }else{now+=Math.max(1,z.left*1000);e.pump()}
   }
   const r=e.result();a(count<20000&&r.sets.length,p.name+' incomplete');a(r.rounds===r.laps.length,p.name+' laps');a(cues.filter(v=>v==='finish').length===1,p.name+' finish cue');cases++;
  }
 }
 let t=0,c=[];
 const e=create({id:'test',mode:'rounds',rounds:2,prepSeconds:3,roundRestSeconds:5,steps:[{name:'A',reps:10}]},()=>t,k=>c.push(k));
 t=3000;e.pump();t=7000;e.confirm();t=9000;e.pump();a(e.snapshot().left===3&&e.snapshot().betweenRounds,'3s');e.pause();t=29000;e.pump();a(e.snapshot().left===3&&e.snapshot().paused,'paused');e.pause();t=32000;e.pump();a(e.snapshot().phase==='work','resume');t=36000;e.confirm();const r=e.result();a(r.rounds===2&&r.laps.join()==='4,4'&&r.elapsedSeconds===13&&r.reps===20,'stats');a(c.join()==='start,rest,start,finish','sounds');
 const zero=create({mode:'rounds',rounds:2,prepSeconds:0,roundRestSeconds:0,steps:[{name:'A',reps:1}]},()=>t);zero.confirm();a(zero.snapshot().phase==='work'&&zero.snapshot().round===2,'zero rest');zero.finish();a(zero.result().rounds===1,'early');
 const late=create({mode:'rounds',rounds:2,prepSeconds:0,roundRestSeconds:5,steps:[{name:'A',seconds:2}]},()=>t);t+=8000;late.pump();a(late.snapshot().phase==='work'&&late.snapshot().round===2&&late.snapshot().left===1,'late');t+=1000;late.pump();a(late.result().rounds===2&&late.result().laps.join()==='2,2','timed lag');
 return {cases,transitions,targeted:3};
}
const html=read('index.html');
const src=html.match(/<script id="du-v23945-manual-circuit">([\s\S]*?)<\/script>/)[1];
const legacy=read('assets/script-0bec12f0115c5ec9.js');
const record=legacy.slice(legacy.indexOf('function recordRoundBlock('),legacy.indexOf('function execIsTimed('));
for(const kind of ['normal','single','early','close','late','muted'])manualScenario(src,record,kind);
const w={};
Function('window',read('assets/du-catalog-runner.js'))(w);
Function('window',read('assets/du-catalog-data.js'))(w);
console.log('Manual timer: 6 scenarios passed; catalog:',runCatalog(w.duCatalogRunner.create,w.duCatalogRecords));
