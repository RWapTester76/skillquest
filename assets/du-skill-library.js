(() => {
  'use strict';
  const front=document.getElementById('duSkillFrontLever');
  if(!front)return;
  const previous=window.duOpenFrontLever;
  window.duOpenFrontLever=function(...args){
    const value=previous?.apply(this,args);
    front.open=true;
    return value;
  };
  const library=document.getElementById('duSkillLibrary');
  for(const row of library.querySelectorAll('.du-skill-row')){
    const marker=row.querySelector('[data-route][data-step]');
    if(!marker)continue;
    const host=document.createElement('div');
    host.className='du-skill-art';
    marker.before(host);
    const title=row.querySelector('summary').lastChild.textContent.trim();
    const paint=()=>{if(row.open)window.duMicroArt?.render(host,{route:marker.dataset.route,step:marker.dataset.step,name:title});};
    row.addEventListener('toggle',paint);paint();
  }
  library.addEventListener('click',e=>{
    const target=e.target.closest('[data-skill-start]');
    if(!target)return;
    const micro=[...document.querySelectorAll('#duMicroGoals [data-skill]')].find(x=>x.dataset.skill===target.dataset.skillStart);
    if(!micro)return;
    navTo('v-home');micro.click();
    document.getElementById('duMicro')?.scrollIntoView({block:'start'});
    micro.focus({preventScroll:true});
  });
})();
