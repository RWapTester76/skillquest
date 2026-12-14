(() => {
  'use strict';
  let opening=null;
  function open(){
    if(opening)return opening;
    opening=new Promise((resolve,reject)=>{
      let request;
      try{request=indexedDB.open('du-personal-tasks',1);}catch(e){reject(e);return;}
      request.onupgradeneeded=()=>request.result.createObjectStore('daily');
      request.onerror=()=>reject(request.error||new Error('Personal tasks storage unavailable'));
      request.onblocked=()=>reject(new Error('Personal tasks database blocked'));
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();opening=null;};
        resolve(db);
      };
    }).catch(e=>{opening=null;throw e;});
    return opening;
  }
  function legacy(){
    try{
      const get=key=>{try{return JSON.parse(localStorage.getItem('as2_'+key));}catch(_){return null;}};
      const pending=get('dailyJournal'),state=get('dailyTasks');
      const valid=v=>v&&typeof v==='object'&&(Array.isArray(v.pool)||(v.days&&typeof v.days==='object'));
      return valid(pending?.state)?pending.state:valid(state)?state:null;
    }catch(_){return null;}
  }
  async function mutate(edit){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('daily','readwrite'),os=tx.objectStore('daily');
      let next=null,changed=false,fallback=null;
      tx.oncomplete=()=>resolve({value:next,changed});
      tx.onabort=()=>reject(fallback||tx.error||new Error('Personal tasks write aborted'));
      const read=os.get('state');
      read.onsuccess=()=>{
        try{
          const previous=read.result??legacy();
          next=edit(previous);
          if(next!==previous||(read.result===undefined&&previous!==null)){
            changed=true;os.put(next,'state');
          }
        }catch(e){fallback=e;tx.abort();}
      };
    });
  }
  window.duPersonalTasksStorage=Object.freeze({mutate,legacy});
})();
