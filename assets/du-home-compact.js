(() => {
  const page=document.getElementById('v-home'), more=document.getElementById('duHomeExtraTools');
  if(!page||!more)return;
  // Move, rather than duplicate, the existing controls; their IDs, listeners and stored data stay intact.
  for(const selector of ['#duHomeActivity','.du-recovery-fold','#duHomeHealthBridge','#liveRecord','#dv228Home','.progress-row','.live-hero']){
    const node=page.querySelector(':scope > '+selector);
    if(node)more.append(node);
  }
})();
