/* Today's scheduled occurrences, rendered independently of daily tasks. */
window.duRenderHomeAgenda=function(home,date,rows){
 const day=isoDate(date);
 const el=(tag,cls,label)=>{
  const node=document.createElement(tag);if(cls)node.className=cls;if(label!=null)node.textContent=label;return node;
 };
 const getMinutes=label=>/^([01]\d|2[0-3]):[0-5]\d$/.test(label)?Number(label.slice(0,2))*60+Number(label.slice(3)):null;
 const clock=stamp=>{
  if(typeof stamp!=='string'||!stamp)return null;
  const d=new Date(stamp);
  if(!Number.isFinite(d.getTime()))return null;
  return {label:[d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':'),day:isoDate(d)};
 };
 const agenda=rows.map(base=>{
  const occurrence=getEffectiveTrain(base,date);
  const completed=isTrainDone(date,base);
  const record=completed?completions[day]?.[base.id]:null;
  const actual=clock(record?.actualStartedAt);
  const scheduled=String(occurrence.time||'');
  const label=actual?.label||(getMinutes(scheduled)!=null?scheduled:'');
  const minutes=getMinutes(label);
  const seconds=Number(record?.elapsedSeconds);
  return {base,occurrence,completed,actual,label,minutes,duration:Number.isFinite(seconds)&&seconds>0?formatWorkoutTime(seconds):''};
 }).sort((a,b)=>{
  const key=r=>r.minutes==null?'~':(r.actual?.day||day)+String(r.minutes).padStart(4,'0');
  return key(a)<key(b)?-1:key(a)>key(b)?1:0;
 });
 if(!agenda.length){home.replaceChildren(el('p','du-agenda-empty','На сегодня ничего не запланировано'));return;}
 const list=el('ul','du-agenda-list');
 agenda.forEach(row=>{
  const li=el('li','du-agenda-row'+(row.completed?' is-done':''));
  const time=el('div','du-agenda-time',row.label||'—');
  const timeHint=row.actual&&row.actual.day!==day?localScheduleDate(row.actual.day).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}):'';
  if(timeHint)time.append(el('small','',timeHint));
  else if(row.completed&&!row.actual&&row.label)time.append(el('small','','по плану'));
  time.setAttribute('aria-label',row.label?[row.actual?'Начало':'По плану',row.label,timeHint].filter(Boolean).join(' '):(row.completed?'Начало не записано':'Время не указано'));
  const detail=el('div','du-agenda-detail');
  detail.append(el('b','',row.occurrence.name),el('small','',[row.completed?'Выполнено':'В плане',row.duration].filter(Boolean).join(' · ')));
  li.append(time,detail);
  if(!row.completed){
   const start=el('button','btn du-agenda-start','Старт');start.type='button';
   start.setAttribute('aria-label','Старт: '+row.occurrence.name);
   start.addEventListener('click',()=>{
    if(isoDate(new Date())!==day){renderHome();return;}
    liveStart(row.base.id);
   });
   li.append(start);
  }
  list.append(li);
 });
 home.replaceChildren(list);
};
