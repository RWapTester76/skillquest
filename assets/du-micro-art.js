(() => {
  'use strict';
  const art=Object.freeze({
    "back/support":["assets/du-elements-redline/back-support.webp", "Держи кольца и оставляй часть веса на стопах."],
    "back/skin":["assets/du-elements-redline/back-skin.webp", "Контролируемый переворот в группировке с опорой для ног."],
    "back/tuck":["assets/du-elements-redline/back-tuck.webp", "Грудь направлена к полу, колени согнуты, локти прямые."],
    "back/full":["assets/du-elements-redline/back-full.webp", "Горизонтальное тело грудью к полу, прямые ноги и локти."],
    "flag/pole":["assets/du-elements-redline/flag-pole.webp", "Верхняя рука тянет, нижняя отталкивает, стопы на полу."],
    "flag/tuck":["assets/du-elements-redline/flag-tuck.webp", "Руки на закреплённой стойке, колени согнуты, таз не опускается."],
    "flag/full":["assets/du-elements-redline/flag-full.webp", "Руки на закреплённой стойке, ноги вместе, корпус горизонтален."],
    "handstand/support":["assets/du-elements-redline/handstand-support.webp", "Наклонный упор с прямыми руками, кисти на неподвижной опоре."],
    "handstand/wall-walk":["assets/du-elements-redline/handstand-wall-walk.webp", "Ладони на полу, стопы на стене; высота остаётся контролируемой."],
    "handstand/free":["assets/du-elements-redline/handstand-free.webp", "Ладони на полу, локти прямые; тело вытянуто вертикально без опоры."],
    "pistol/full":["assets/du-elements-redline/pistol-full.webp", "Присед на одной ноге: опорная стопа целиком на полу, вторая нога вытянута вперёд."],
    'lever/hollow':['assets/davinci-night/lever-hollow-redline.webp','Лёжа на спине: для лёгкого варианта согни колени и оставь поясницу у пола.'],
    'lever/active':['assets/davinci-night/lever-active-redline.webp','Вис на прямых руках. Если тяжело, оставь часть веса на ногах.'],
    'lever/scapular':['assets/davinci-night/lever-scapular-redline.webp','На перекладине корпус немного поднимается движением лопаток, локти не сгибаются.'],
    'pistol/sit':['assets/davinci-night/pistol-sit-redline.webp','Сядь на высокую опору и встань. Обе стопы на полу.'],
    'pistol/support':['assets/davinci-night/pistol-support-redline.webp','Неглубокий присед на одной ноге с рукой на неподвижной опоре.'],
    'pistol/box':['assets/davinci-night/pistol-box-redline.webp','Присед на одной ноге до высокой скамьи с опорой для руки.'],
    'flag/knees':['assets/davinci-night/flag-knees-redline.webp','Боковая планка на предплечье и согнутых коленях.'],
    'flag/side':['assets/davinci-night/flag-side-redline.webp','Боковая планка на предплечье и стопах.'],
    'handstand/wall':['assets/skill-library/handstand-wall.webp','Стойка грудью к стене, ладони на полу и локти выпрямлены.'],
    'flag/reach':['assets/davinci-night/flag-reach-redline.webp','В боковой планке свободная рука вытянута над головой.']
  });
  const title=document.getElementById('duMicroName');
  const card=document.getElementById('duMicro');
  if(!title||!card)return;
  const make=(tag,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;return el;};
  let host=document.getElementById('duMicroVisual');
  if(!host){host=make('div','du-micro-visual');host.id='duMicroVisual';title.after(host);}
  const dialog=make('dialog','du-micro-art-dialog');
  const heading=make('h3');heading.id='duMicroArtTitle';dialog.setAttribute('aria-labelledby',heading.id);
  const close=make('button','btn');close.type='button';close.textContent='Закрыть';
  close.addEventListener('click',()=>dialog.close());
  const big=make('img'),description=make('p');
  const frame=make('div','du-micro-art-frame'), zoom=make('button','btn btn-sm');
  zoom.type='button';
  zoom.textContent='Увеличить';
  zoom.setAttribute('aria-pressed','false');
  function setZoom(on){
    frame.classList.toggle('is-zoomed',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.textContent=on?'По ширине экрана':'Увеличить';
    frame.scrollLeft=0;frame.scrollTop=0;
  }
  zoom.addEventListener('click',()=>setZoom(!frame.classList.contains('is-zoomed')));
  frame.append(big);
  dialog.append(heading,zoom,frame,description,close);
  document.body.append(dialog);
  function open(info,name){
    if(dialog.open)return;
    heading.textContent=name||'Техника упражнения';
    big.src=info[0];big.alt=info[1];
    description.textContent=info[1];
    dialog.showModal();setZoom(false);
  }
  function render(target,step){
    if(!target||!step)return;
    const token=step.route+'/'+step.step;
    if(target.dataset.artStep===token&&target.firstElementChild)return;
    target.dataset.artStep=token;
    target.replaceChildren();
    const info=art[token];
    if(!info)return;
    const button=make('button','du-micro-art-button');button.type='button';
    button.setAttribute('aria-label','Увеличить рисунок: '+(step.name||'техника упражнения'));
    button.setAttribute('aria-haspopup','dialog');
    const thumb=make('img');thumb.alt=info[1];thumb.decoding='async';thumb.src=info[0];
    const hint=make('span');hint.textContent='Увеличить рисунок';
    thumb.addEventListener('error',()=>{if(button.parentElement===target)button.remove();},{once:true});
    button.append(thumb,hint);
    button.addEventListener('click',()=>open(info,step.name));
    target.append(button);
  }
  window.duMicroArt=Object.freeze({render});
  document.addEventListener('du:micro-step',e=>render(host,e.detail));
  if(card.dataset.route&&card.dataset.step)render(host,{route:card.dataset.route,step:card.dataset.step,name:title.textContent});
})();
