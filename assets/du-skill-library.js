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
  document.getElementById('duSkillFlagPractice')?.addEventListener('click',()=>{
    const micro=document.querySelector('#duMicroGoals [data-skill="flag"]');
    if(!micro)return;
    navTo('v-home');micro.click();
    document.getElementById('duMicro')?.scrollIntoView({block:'start'});
    micro.focus({preventScroll:true});
  });
})();
