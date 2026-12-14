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
 const openOnDay=home.dataset.fullDay===day;
 const pending=agenda.filter(row=>!row.completed), completed=agenda.filter(row=>row.completed).reverse();
 const priority=['slateMint','coldRose'].includes(document.body.dataset.duTheme)
  ? [...pending.slice(0,1),...completed.slice(0,2),...pending.slice(1),...completed.slice(2)]
  : [...pending,...completed];
 const preview=new Set(priority.slice(0,3));
 const extraRows=[];
 const list=el('ul','du-agenda-list');list.id='du81AgendaList';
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
  if(!preview.has(row))extraRows.push(li);
  list.append(li);
 });
 if(!extraRows.length){home.replaceChildren(list);return;}
 const more=el('button','btn btn-sm du81-agenda-more');more.type='button';
 more.setAttribute('aria-controls',list.id);
 let open=openOnDay;
 const update=()=>{
  extraRows.forEach(li=>{li.hidden=!open;});
  more.textContent=open?'Свернуть расписание':'Весь день · '+agenda.length;
  more.setAttribute('aria-expanded',String(open));
 };
 more.addEventListener('click',()=>{open=!open;home.dataset.fullDay=open?day:'';update();});
 update();home.replaceChildren(list,more);
};
