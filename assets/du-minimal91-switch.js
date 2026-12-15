(()=>{
 'use strict';
 const key='du.skillquest.layout.v1', root=document.body;
 const profile=document.getElementById('themesGrid');
 if(!root||!profile)return;
 const toggle=document.createElement('button');
 toggle.id='duMinimal91Toggle';
 toggle.type='button';
 toggle.className='btn btn-sm';
 toggle.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:0 0 12px;min-height:44px;text-align:left;';
 const label=document.createElement('span'), status=document.createElement('strong');
 label.textContent='Холодная роза · минимализм';toggle.append(label,status);
 profile.before(toggle);
 let enabled=true;
 try{enabled=localStorage.getItem(key)!=='classic'}catch(_){}
 const render=()=>{
  root.classList.toggle('du-minimal91',enabled);
  toggle.setAttribute('aria-pressed',String(enabled));
  status.textContent=enabled?'Вкл.':'Выкл.';
 };
 toggle.addEventListener('click',()=>{
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'minimal':'classic')}catch(_){}
  render();
 });
 render();
})();
