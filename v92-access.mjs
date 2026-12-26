const DEFAULT_MESSAGE='Merci de contacter ton superviseur pour réactiver ton accès à APS Study.';
export function decodeAccess92(data){
 if(data==null)return {locked:false,message:''};
 if(typeof data.locked!=='boolean'||typeof data.message!=='string'||data.message.length>500)throw Error('État d’accès invalide');
 return {locked:data.locked,message:data.locked?(data.message.trim()||DEFAULT_MESSAGE):''};
}
export function lockPayload92(locked,message){
 if(typeof locked!=='boolean')throw Error('État invalide');
 const text=typeof message==='string'?message.trim():'';
 if(text.length>500)throw Error('Message trop long');
 return {locked,message:locked?(text||DEFAULT_MESSAGE):''};
}
export function createAccessState92(render){
 let account='',generation=0,state=null;
 return {
  start(id){account=id;state=null;return ++generation},
  current(id,g){return id===account&&g===generation},
  apply(id,g,data){if(id!==account||g!==generation)return false;state=decodeAccess92(data);render(state);return !state.locked},
  fail(id,g){if(id!==account||g!==generation)return;render(state?.locked?state:null)},
  reset(){account='';generation++;state=null;render({locked:false,message:''})}
 };
}
let active='',unsubscribe=null,current=null,waiter=null,watchTimer=null,retryTimer=null;
let shield=null;
function shieldRender92(state){
 if(state&&!state.locked){if(shield?.open)shield.close();return}
 if(!shield){
  shield=document.createElement('dialog');shield.id='access92-shield';shield.setAttribute('aria-labelledby','access92-title');
  shield.style.cssText='width:min(440px,calc(100% - 32px));max-height:85dvh;overflow:auto;border:1px solid #8886;border-radius:20px;padding:24px;text-align:center;background:var(--v33card,#1a2334);color:var(--v33text,#fff)';
  shield.addEventListener('cancel',e=>e.preventDefault());
  shield.addEventListener('close',()=>{if(current?.locked||current===null&&active)queueMicrotask(()=>{if(active&&(!current||current.locked)&&!shield.open)shield.showModal()})});
  const style=document.createElement('style');style.textContent='#access92-shield::backdrop{background:#101522f5}#access92-shield p{white-space:pre-wrap;overflow-wrap:anywhere}';document.head.append(style);
  document.body.append(shield);
  new MutationObserver(records=>{if(!active||current&&!current.locked)return;if(records.some(r=>r.target!==shield&&r.target instanceof HTMLDialogElement&&r.target.open)){if(shield.open)shield.close();shield.showModal()}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 }
 const h=document.createElement('h2');h.id='access92-title';h.textContent=state?.locked?'Accès temporairement suspendu':'Vérification de l’accès';
 const p=document.createElement('p');p.textContent=state?.locked?state.message:'Connexion au serveur nécessaire. L’accès sera rétabli dès que la vérification sera possible.';
 shield.replaceChildren(h,p);if(!shield.open)shield.showModal();
}
const stateMachine=createAccessState92(shieldRender92);
function settle92(ok){const fn=waiter;waiter=null;fn?.(ok)}
export function stopAccess92(){
 unsubscribe?.();unsubscribe=null;clearTimeout(watchTimer);clearTimeout(retryTimer);active='';current=null;settle92(false);stateMachine.reset();
}
function reconnect92(account,adapter){
 clearTimeout(retryTimer);retryTimer=setTimeout(()=>{if(active===account)startWatch92(account,adapter)},5000);
}
function startWatch92(account,adapter){
 unsubscribe?.();unsubscribe=null;clearTimeout(watchTimer);clearTimeout(retryTimer);
 const g=stateMachine.start(account);
 function failed(){if(active!==account||!stateMachine.current(account,g))return;
  clearTimeout(watchTimer);if(!current?.locked)current=null;shieldRender92(current);settle92(false);reconnect92(account,adapter);
 }
 watchTimer=setTimeout(failed,8000);
 try{unsubscribe=adapter.watchAccess92(account,data=>{
  if(active!==account||!stateMachine.current(account,g))return;
  clearTimeout(watchTimer);clearTimeout(retryTimer);
  let next;try{next=decodeAccess92(data)}catch{failed();return}
  const previous=current;current=next;const initial=!!waiter;
  stateMachine.apply(account,g,data);settle92(!next.locked);
  if(cloudReady&&cloudUser?.uid===account){
   if(next.locked){stopOwnProgressWatch();clearTimeout(syncTimer)}
   else if(!previous||previous.locked){startOwnProgressWatch();if(dirty)scheduleSync(0);else void refreshProgress()}
  }
  if(!initial&&!next.locked&&!cloudReady&&cloudUser?.uid===account)setTimeout(()=>{if(active===account&&current&&!current.locked&&!cloudReady&&cloudUser?.uid===account){if(cloudBusy)reconnect92(account,adapter);else cloudAction(openAccount)}},50);
 },failed)}catch{failed()}
}
export async function allowOpen92(account,adapter){
 if(!await adapter.isStudentAccess92(account)){if(active)stopAccess92();return true}
 if(active!==account){stopAccess92();active=account;current=null;shieldRender92(null)}
 if(current&&!current.locked&&unsubscribe)return true;
 return new Promise(resolve=>{settle92(false);waiter=resolve;startWatch92(account,adapter)});
}
export async function openControl92({adapter,target,verify}){
 if(!await verify())return;
 const d=document.createElement('dialog');d.className='panel';d.style.cssText='width:min(440px,calc(100% - 24px));max-height:85dvh;overflow:auto';
 const h=document.createElement('h2');h.textContent='Accès de l’étudiant';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Chargement…';
 const label=document.createElement('label');label.textContent='Message privé';
 const input=document.createElement('textarea');input.maxLength=500;input.rows=4;input.style.width='100%';label.append(input);label.hidden=true;
 const toggle=document.createElement('button');toggle.type='button';toggle.disabled=true;
 const close=document.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>d.close();
 d.append(h,status,label,toggle,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
 let access;
 const refresh=async()=>{access=decodeAccess92(await adapter.loadAccess92(target));if(!d.isConnected||!await verify())return;
  status.textContent=access.locked?'Accès suspendu':'Application accessible';label.hidden=access.locked;input.value=access.message||DEFAULT_MESSAGE;toggle.textContent=access.locked?'Débloquer l’application':'Bloquer l’application';toggle.disabled=false;
 };
 toggle.onclick=async()=>{if(!access||!await verify())return;
  const next=lockPayload92(!access.locked,input.value);
  if(next.locked&&!confirm('Suspendre l’accès sur tous les appareils ?'))return;
  toggle.disabled=true;close.disabled=true;
  try{await adapter.setAccess92(target,next);await refresh()}catch{status.textContent='Modification non confirmée. Ferme et actualise pour vérifier l’état.'}finally{close.disabled=false}
 };
 try{await refresh()}catch{status.textContent='État inaccessible. Vérifie les permissions serveur.'}
}
