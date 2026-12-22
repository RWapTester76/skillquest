(() => {
  const page=document.getElementById('v-home'),plan=document.getElementById('duHomeTrainingCard');
  const more=document.getElementById('duHomeExtraTools'), daily=document.getElementById('dailyTasksCard');
  const micro=document.getElementById('duMicro');
  if(!page||!plan||!more||!daily||!micro)return;

  const fresh=(tag,cls,label)=>{
    const node=document.createElement(tag);node.className=cls;
    if(label)node.textContent=label;
    return node;
  };
  const makeFold=(cls,title)=>{
    const fold=fresh('details','card '+cls);
    const summary=fresh('summary','du85-fold-summary');
    summary.append(fresh('b','',title));fold.append(summary);
    return {fold,summary};
  };
  const day=page.querySelector(':scope > .page-kicker');
  const dayTitle=day?.querySelector('h2'),date=document.getElementById('homeDate');
  if(!day||!dayTitle||!date)return;
  const personal=makeFold('du85-personal','Мои задания');
  const step=makeFold('du85-step-more','Навык, техника и отметка');
  const planTools=makeFold('du85-plan-tools','Журнал и календарь');
  const openActions=document.getElementById('duMicroStart');
  const overview=micro.querySelector('.du81-micro-overview');
  const planActions=plan.querySelector('.du81-agenda-links');
  const all=[
    ['homeWorkoutTime',day],
    ['dailyTaskCount',personal.summary],
    ['dailyTasksCard',personal.fold],
    ['liveQuick',more],
    ['duMicroVisual',step.fold],
    ['duMicroGoals',step.fold],
    ['duMicroMark',step.fold],
    [micro.querySelector('.du81-micro-links'),step.fold],
    [openActions,overview],
    [planActions,planTools.fold],
  ].map(([selector,to])=>[typeof selector==='string'?document.getElementById(selector):selector,to])
  .filter(([node,to])=>node&&to);
  const oldHeading=dayTitle.textContent;
  const planTitle=plan.querySelector('.card-title-left'),oldPlanTitle=planTitle?.textContent;
  const navigation=document.querySelector('nav.nav-bottom');
  const library=navigation?.querySelector('[data-v="library"]');
  const libraryLabel=library?.querySelector('span');
  if(libraryLabel){
    libraryLabel.classList.add('du85-nav-full-label');
    library.setAttribute('aria-label',libraryLabel.textContent.trim());
    library.append(fresh('span','du85-nav-short-label','База'));
  }
  const oldDateSlot=document.createComment('date slot');
  date.before(oldDateSlot);
  const dailySlot=document.createComment('original personal list slot');
  daily.before(dailySlot);
  const positions=new Map(all.map(([node])=>{
    const slot=document.createComment('original: '+(node.id||node.className));
    node.before(slot);
    return [node,slot];
  }));
  function nameAction(){
    if(!openActions||!page.classList.contains('du85-home'))return;
    const label=openActions.textContent.trim();
    const title=label.startsWith('Таймер')?'Открыть таймер':'Открыть счётчик';
    openActions.dataset.du85Action=label.startsWith('Таймер')?'timer':'count';
    openActions.setAttribute('aria-label',label);
    openActions.title=title+' — '+label;
  }
  if(openActions)new MutationObserver(nameAction).observe(openActions,{childList:true,characterData:true,subtree:true});

  window.duSlateHome=function(active){
    if(page.classList.contains('du85-home')===Boolean(active))return;
    page.classList.toggle('du85-home',Boolean(active));
    if(active){
      dayTitle.before(date);dayTitle.textContent='Сегодня';if(planTitle)planTitle.textContent='План';
      dailySlot.after(personal.fold);
      micro.append(step.fold);
      more.append(planTools.fold);
      for(const [node,to] of all)to.append(node);
      nameAction();
    }else{
      oldDateSlot.after(date);dayTitle.textContent=oldHeading;if(planTitle)planTitle.textContent=oldPlanTitle;
      for(const [node,slot] of positions)slot.after(node);
      personal.fold.remove();step.fold.remove();planTools.fold.remove();
      openActions?.removeAttribute('aria-label');
      openActions?.removeAttribute('title');
    }
    if(typeof renderHome==='function')renderHome();
  };
  window.duSlateHome(['slateMint','coldRose'].includes(document.body.dataset.duTheme));
})();
