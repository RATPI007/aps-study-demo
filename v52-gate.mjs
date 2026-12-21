// V52 – visible, student-only workflow. No claim of server-enforced browser navigation.
import {supervisionSnapshot,restriction52,validPlan52,resolved,popupModel64,freshTasks83,freshModel83} from './v52-policy.mjs?v=89';
import {device89,events88,active89,duration88} from './v88-activity.mjs?v=89';
const STUDENT_FINGERPRINT='3e34fa8e96920d152f53f4e1e9157be4256a4ecc8cddecdb6d818fb98513082d';
let actor='',student=false,roleGeneration=0,identityPending='',overrides=[],lastOverride=0,overrideLoading=false,opened='',lastPopup='',lastLevel=-1,auditBusy=false;
const rawGo=go,rawWrite=v28Write,rawBegin=begin,rawOfficial=startOfficial,rawFinish=finish;
const resources=new Set(['home','tasks33','category33','agenda','study','revise','reviseFull','reviseExpress','reviseTools','courses','flash','more','backup','releaseHistory39','formation','digital33','aiHistory34','goals33','review33','vacances','formationEdit33','formationLegacy33','report']);
// V85 (demande HK) : tant qu'une tâche demandée n'est pas traitée, aucun autre menu ; la fenêtre reste ouverte (pas de ×) jusqu'au traitement.
const freshOk=new Set(['home']);
// V86 : « Faire maintenant » ouvre seulement ce que la tâche demande, 30 min, avec un bandeau pour revenir répondre.
const work83Views={agenda:['agenda','tasks33','category33'],learn:['study','revise','reviseFull','reviseExpress','reviseTools','courses','flash','chapters','aps1Detail','aps3Detail','levels','errors','tests','formation','digital33','aiHistory34','tasks33','category33'],update:['agenda','tasks33','category33','bilan','formation'],complete:['agenda','tasks33','category33','bilan','formation','more','goals33','vacances']};
const work83Start={agenda:'agenda',learn:'study',update:'agenda',complete:'agenda',other:'home'};
let work83=null;
const workActive83=()=>!!work83&&(fresh83(new Set()).some(r=>r.id===work83.id)||policy().pending.some(r=>r.id===work83.id&&(!r.planned||r.critical)));
const workAllows83=view=>{if(!workActive83())return false;const list=work83Views[work83.cat];return !list||list.includes(view)};
function workBar83(){
 let bar=document.getElementById('work83');const on=isStudent()&&workActive83();
 if(!on){if(work83&&!workActive83())work83=null;bar?.remove();return}
 if(!bar){bar=document.createElement('button');bar.type='button';bar.id='work83';bar.onclick=()=>{const x=a29Rows().find(r=>r.id===work83?.id);work83=null;agendaTask89=null;bar.remove();if(x?.data.assigned71)assignedDetail71(x);else check(true)};document.body.append(bar)}
 bar.textContent='Tâche en cours : '+(work83.title||'Tâche')+' · Répondre ›';
}
let agendaTask89=null;
function prepare89(id,mode){
 const task=a29Rows().find(r=>r.id===id);if(!isStudent()||!task)return;
 const d=task.data,cat=d.taskCategory71||'other';
 work83={id,cat:mode==='plan'?'agenda':cat,title:d.title};if(dialog.open)dialog.close();workBar83();
 if(mode==='now'&&!['agenda','update'].includes(cat)){rawGo(work83Start[cat]||'home');return}
 rawGo('agenda');
 const today=a29ISO(new Date()),due=d.deadline48||'';a29Choose(due>=today?due:today);
 if(mode==='now'&&cat==='update'){
   const pick=document.createElement('dialog');pick.className='panel';const h=document.createElement('h3');h.textContent='Quel événement faut-il modifier ?';pick.append(h);
   const options=a29Rows().filter(x=>!x.data.assigned71&&!isTask47(x.data)&&!x.data.pending48&&!x.id.startsWith('task-plan89:')&&!x.id.startsWith('official-'));
   for(const x of options){const btn=document.createElement('button');btn.type='button';btn.textContent=x.data.date+' · '+x.data.title;btn.onclick=()=>{pick.close();agendaTask89={id,mode,target:x.id};a29Choose(x.data.date);a29Open(x.id)};pick.append(btn)}
   if(!options.length){const p=document.createElement('p');p.textContent='Aucun événement modifiable. Tu peux revenir à la tâche et la planifier.';pick.append(p)}
   const cancel=document.createElement('button');cancel.textContent='Retour à la tâche';cancel.onclick=()=>{pick.close();assignedDetail71(task)};pick.append(cancel);pick.addEventListener('close',()=>pick.remove(),{once:true});document.body.append(pick);pick.showModal();return
 }
 const existing=mode==='plan'?a29Rows().find(x=>x.id===d.plannedEvent89):null;
 agendaTask89={id,mode,target:existing?.id||null};a29Open(existing?.id);if(!existing){document.getElementById('a29title').value=d.title;document.getElementById('a29description').value=d.description||'';}
}
window.apsWork83={can:()=>isStudent(),start:id=>prepare89(id,'now'),plan:id=>prepare89(id,'plan')};
function saveLinked89(data,id){
 const ctx=agendaTask89,task=a29Rows().find(r=>r.id===ctx.id);if(!task)return false;
 const due=task.data.deadline48||'',late=policy().pending.find(r=>r.id===task.id);
 if(ctx.mode==='plan'){
 if(late&&(late.critical||!validPlan52(late,Date.parse(data.date+'T'+(data.time||'00:00'))))){alert('Choisis un créneau autorisé dans les 48 h initiales.');return false}
 if(!late&&due&&((data.endDate||data.date)>due)){alert('Le créneau doit respecter l’échéance.');return false}
 if(Date.parse(data.date+'T'+(data.time||'23:59'))<Date.now()||data.repeat){alert('Choisis un créneau futur, sans répétition.');return false}
 }
 const done=ctx.mode==='now',eventId=id||(done?'task-event89:':'task-plan89:')+task.id;
 const match=a29Rows().find(x=>x.id!==eventId&&x.id!==task.id&&!x.data.assigned71&&!isTask47(x.data)&&x.data.title.trim().toLowerCase()===data.title.trim().toLowerCase()&&x.data.date===data.date&&(x.data.time||'')===(data.time||''));
 if(match){alert('Un événement identique existe déjà. Reviens à la tâche pour éviter un doublon.');return false}
 const at=new Date().toISOString();
 const next={...task.data,pending48:false,date:data.date,time:data.time||'',endDate:data.endDate||'',endTime:data.endTime||'',allDay:!!data.allDay,...(done?{status:'Terminé',doneAt78:a29ISO(new Date()),linkedEvent89:eventId,comment47:'Événement enregistré dans l’agenda.'}:{status:'Prévu',plannedEvent89:eventId,...(late?{regularization52:{scheduledAt:new Date(data.date+'T'+(data.time||'00:00')).toISOString(),started:late.started}}:{})})};
 const replaced=done&&task.data.plannedEvent89&&task.data.plannedEvent89!==eventId?a29Rows().find(x=>x.id===task.data.plannedEvent89):null;
 const ok=updateProgress(p=>{p.v28Records??={};const rows=p.v28Records.events??=[];rows.push({id:eventId,rev:v28Id(),at,deleted:false,data:{...data,taskLink89:task.id}},{id:task.id,rev:v28Id(),at,deleted:false,data:next});if(replaced)rows.push({id:replaced.id,rev:v28Id(),at,deleted:true,data:replaced.data})});
 if(ok){agendaTask89=null;work83=null;scheduleSync(0);record(done?'complete':'plan','events:'+task.id,'agenda',done?'Événement enregistré':'Créneau enregistré',0,task.data.title);queueMicrotask(()=>check(true))}
 return ok;
}
const allowed=(view,level)=>level===0||resources.has(view)||(level===1&&['bilan','stats49','history','chapters','errors','levels'].includes(view));
const titleFor=id=>{const [i,j]=String(id).split('-').map(Number);return V32_GROUPS[i]?.[2]?.[j]?.split('|')[0]||null};
const snapshot=()=>supervisionSnapshot(S,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]);
const policy=()=>restriction52(snapshot(),overrides);
const isStudent=()=>student&&cloudReady&&cloudAuthorized&&cloudUser?.uid===actor;
const auditKey=id=>'aps-v52-unsent-audit-'+id;
function readQueue(id){try{const q=JSON.parse(localStorage.getItem(auditKey(id))||'[]');return Array.isArray(q)?q:[]}catch{return []}}
function putQueue(id,rows){try{localStorage.setItem(auditKey(id),JSON.stringify(rows.slice(-300)))}catch{}}
let local89=[],session89=crypto.randomUUID().slice(0,12),deviceLabel89=device89(navigator.userAgent,navigator.platform,navigator.maxTouchPoints),lastInput89=Date.now(),tick89=Date.now(),audit89=[],lastRead89=0,reading89=false;
function record(type,taskKey='',view='',detail='',ms=0,title=''){
 if(!isStudent())return;
 const q=readQueue(actor);q.push({id:crypto.randomUUID(),type,taskKey,view,detail:JSON.stringify({v:89,s:session89,d:deviceLabel89,t:Date.now(),a:String(detail).slice(0,22),m:ms,l:String(title).slice(0,30)})});
 const entry=q.at(-1);local89.push({...entry,eventId:entry.id,at:Date.now()});local89=local89.filter(x=>x.at>Date.now()-8*86400000);putQueue(actor,q);flushAudit();
}
async function flushAudit(){
 if(!isStudent()||auditBusy||!navigator.onLine)return;
 auditBusy=true;const owner=actor;
 try{
   for(let n=0;n<30;n++){
     if(!isStudent()||actor!==owner)break;
     const row=readQueue(owner)[0];if(!row)break;
     try{await cloud.audit52(row)}catch{break}
     putQueue(owner,readQueue(owner).filter(x=>x.id!==row.id));
   }
 }finally{auditBusy=false}
}
async function refreshOverrides(force=false){
 if(!isStudent()||overrideLoading||!force&&Date.now()-lastOverride<30000)return;
 overrideLoading=true;const owner=actor;lastOverride=Date.now();
 try{const x=await cloud.loadOverrides52();if(isStudent()&&actor===owner)overrides=x}catch{}finally{overrideLoading=false}
}
function resetIdentity(){
 student=false;actor='';overrides=[];session89=crypto.randomUUID().slice(0,12);work83=null;agendaTask89=null;local89=[];audit89=[];lastRead89=0;lastInput89=tick89=Date.now();lastLevel=-1;lastPopup='';lastOverride=0;opened='';dialog.close();
}
async function refreshIdentity(){
 const uid=cloudReady&&cloudAuthorized&&cloudUser?.uid||'';
 if(uid===actor||uid===identityPending)return;
 const gen=++roleGeneration;resetIdentity();identityPending=uid;
 if(!uid||!crypto.subtle){identityPending='';return}
 try{
   const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid));
   if(gen!==roleGeneration||!cloudReady||cloudUser?.uid!==uid)return;
   actor=uid;student=Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('')===STUDENT_FINGERPRINT;
   if(student){lastInput89=tick89=Date.now();await refreshOverrides(true);if(isStudent()){opened=uid;record('open','','home');check(true);void homeTime89()}}
 }finally{if(gen===roleGeneration)identityPending=''}
}
const dialog=document.createElement('dialog');dialog.id='v52gate';
dialog.setAttribute('aria-label','Régularisation des tâches');
dialog.addEventListener('cancel',e=>e.preventDefault());
document.body.append(dialog);
const css=document.createElement('style');css.textContent='#work83{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:50;padding:10px 14px;border:0;border-radius:14px;background:#e0383e;color:#fff;font-weight:600;font-size:15px;text-align:left;box-shadow:0 4px 16px #0003}#v52gate{width:min(500px,calc(100% - 24px));max-height:85dvh;overflow:auto;background:var(--v33card,#1a2334);color:var(--v33text,#fff);border:1px solid #999;border-radius:18px;padding:18px}#v52gate::backdrop{background:#0008}#v52gate form{border-top:1px solid #8885;padding:12px 0}#v52gate input{display:block;width:100%;padding:8px;border-radius:8px}#v52gate button{max-width:100%;white-space:normal}#v52gate small{display:block}';document.head.append(css);
function localDateTime(ms){
 const d=new Date(ms), pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}
function plan(row,when){
 if(!isStudent())return false;
 const current=snapshot().late.find(x=>x.key===row.key);
 if(!validPlan52(current,when)){alert('Choisis un créneau futur dans les 48 h initiales. Un retard critique ne peut plus être reporté.');return false}
 const existing=(current.kind==='events'?a29Rows():v28Rows(current.kind)).find(x=>x.id===current.id);
 if(!existing)return false;
 const at=new Date().toISOString(), iso=new Date(when).toISOString(), day=localDateTime(when).slice(0,10), time=localDateTime(when).slice(11);
 const eventId='v52-plan:'+current.kind+':'+current.id;
 // Record the plan and its calendar companion in a single local progress update.
 const ok=updateProgress(p=>{
   p.v28Records??={};
   (p.v28Records[current.kind]??=[]).push({id:current.id,rev:v28Id(),at,deleted:false,data:{...existing.data,regularization52:{scheduledAt:iso,started:current.started}}});
   (p.v28Records.events??=[]).push({id:eventId,rev:v28Id(),at,deleted:false,data:{title:'Régularisation : '+current.title,kind:'Révision',status:'Prévu',date:day,time,allDay:false,description:'Créneau choisi pour une tâche en retard.',regularizationFor:current.key}});
 });
 if(ok)record('plan',current.key,'agenda',iso);
 return ok;
}
function openTask(row){
 dialog.close();
 const assigned=row.kind==='events'&&a29Rows().find(x=>x.id===row.id&&x.data.assigned71);if(assigned){assignedDetail71(assigned);return}
 work83={id:row.id,cat:row.kind==='events'?'agenda':'learn',title:row.title};
 if(row.kind==='events')open47(row.id);
 else{const [i,j]=row.id.split('-').map(Number);v43OpenCategory(i,j)}
}
const fresh83=lateKeys=>freshTasks83(a29Rows()).filter(r=>!lateKeys.has(r.key));
function freshRow83(row){
 const b=document.createElement('button');b.type='button';b.className='popup65row';
 const t=document.createElement('strong');t.textContent=row.title+' ›';
 const d=document.createElement('small');d.textContent=(row.by?'Demandée par '+row.by+' · ':'')+(row.due?'Échéance : '+date55(row.due):'Sans échéance');
 b.append(t,d);b.onclick=()=>openTask(row);return b;
}
function renderFresh83(rows,append){
 if(!append){const model=freshModel83(rows);dialog.replaceChildren();popupHeader65(dialog,model,false);const p=document.createElement('p');p.textContent=model.info;dialog.append(p)}
 else{const h=document.createElement('h3');h.textContent='À traiter aussi ('+rows.length+')';dialog.append(h)}
 for(const row of rows)dialog.append(freshRow83(row));
}
function renderPopup(p){
 if(!isStudent()||!p.pending.length||session?.active)return;
 const model=popupModel64(p);if(!model)return;const {rows,title,info}=model;
 dialog.replaceChildren();
 popupHeader65(dialog,model);
 for(const row of rows){
   dialog.append(popupTask65(row,()=>openTask(row)));
   if(!row.critical){
     const panel=document.createElement('details');panel.className='popup65plan';
     const summary=document.createElement('summary');summary.textContent='Planifier un créneau';panel.append(summary);
     const form=document.createElement('form');
     const label=document.createElement('label');label.textContent='Date et heure';
     const input=document.createElement('input');input.type='datetime-local';input.required=true;input.min=localDateTime(Date.now()+60000);input.max=localDateTime(row.started+48*3600000);label.append(input);form.append(label);
     const submit=document.createElement('button');submit.type='submit';submit.className='primary';submit.textContent='Confirmer';form.append(submit);
     form.onsubmit=e=>{e.preventDefault();if(plan(row,Date.parse(input.value))){dialog.close();lastPopup='';check(true);if(!dialog.open)rawGo('agenda')}};
     panel.append(form);dialog.append(panel);
   }
 }
 if(!dialog.open)dialog.showModal();
}
function check(force=false){
 if(!isStudent()){if(dialog.open)dialog.close();return}
 const p=policy();
 if(p.level!==lastLevel){record('restriction','','',String(p.level));lastLevel=p.level}
 workBar83();
 if(workActive83()||agendaTask89&&document.getElementById('a30dialog')?.open)return;
 const model=p.level?popupModel64(p):null,fresh=workActive83()?[]:fresh83(new Set(model?model.rows.map(r=>r.key):[]));
 if(!model&&!fresh.length){if(dialog.open)dialog.close();lastPopup='';return}
 const sig=(model?p.level+':'+p.pending.map(r=>r.key+':'+r.critical+':'+r.planned).join('|'):'0')+'|'+freshModel83(fresh)?.signature;
 if(!model&&dialog.open&&!fresh.some(r=>dialog.dataset.fresh83?.includes(r.key))){dialog.close()}
 if(!session?.active&&!document.hidden&&(force||sig!==lastPopup||!model&&!dialog.open)&&!document.querySelector('#a30dialog[open],#v34dialog[open],#v43dialog[open],#box46[open],dialog[open]:not(#v52gate)')){
   lastPopup=sig;record('popup','','',String(p.level));
   if(model){renderPopup(p);if(fresh.length&&dialog.open)renderFresh83(fresh,true)}
   else{renderFresh83(fresh,false);if(!dialog.open)dialog.showModal()}
   dialog.dataset.fresh83=fresh.map(r=>r.key).join('|');
 }
}
go=function(view,...args){
 if(isStudent()){
   const p=policy();
   if(!workAllows83(view)&&(!allowed(view,p.level)||!freshOk.has(view)&&fresh83(new Set()).length)){record('blocked','',String(view));check(true);return}
   if(view!==currentView)record('view','',String(view));
 }
 const result=rawGo(view,...args);if(isStudent()){if(view==='backup'){const app=document.getElementById('app');const note=document.createElement('p');note.textContent='Suivi pédagogique : les ouvertures, actions, reports et régularisations sont journalisés.';app?.append(note)}queueMicrotask(()=>check())}return result;
};
begin=function(...args){if(isStudent()&&policy().level&&!workAllows83('tests')){record('blocked','','qcm');check(true);return}return rawBegin(...args)};
startOfficial=function(...args){if(isStudent()&&policy().level&&!workAllows83('tests')){record('blocked','','exam');check(true);return}return rawOfficial(...args)};
finish=function(...args){const active=isStudent()&&session?.active,before=S.history?.length||0;const result=rawFinish(...args);if(active&&(S.history?.length||0)>before){const q=S.history.at(-1);record('complete','','result','QCM terminé',0,String(q.title||'QCM')+' '+q.score+'/'+q.total)}return result};
v28Write=function(kind,data,id,deleted=false){
 if(!isStudent())return rawWrite(kind,data,id,deleted);
 if(kind==='events'&&agendaTask89&&document.getElementById('a30dialog')?.open&&!deleted&&(id||null)===(agendaTask89.target||null))return saveLinked89(data,id);
 const linked=kind==='events'&&id&&a29Rows().find(x=>x.id===id)?.data?.taskLink89;
 if(linked){const task=a29Rows().find(x=>x.id===linked);if(task&&task.data.status!=='Terminé'&&task.data.plannedEvent89===id){
   const at=new Date().toISOString(),next=deleted?{...task.data,pending48:true,plannedEvent89:'',regularization52:null}:{...task.data,date:data.date,time:data.time||'',endDate:data.endDate||'',endTime:data.endTime||'',allDay:!!data.allDay};
   if(!deleted){const late=policy().pending.find(r=>r.id===task.id);if(late&&(late.critical||!validPlan52(late,Date.parse(data.date+'T'+(data.time||'00:00'))))||!late&&task.data.deadline48&&(data.endDate||data.date)>task.data.deadline48){alert('Le créneau dépasse l’échéance de la tâche.');return false}if(late)next.regularization52={scheduledAt:new Date(data.date+'T'+(data.time||'00:00')).toISOString(),started:late.started}}
   const ok=updateProgress(p=>{const rows=p.v28Records.events;rows.push({id,rev:v28Id(),at,deleted,data:{...data,taskLink89:linked}},{id:task.id,rev:v28Id(),at,deleted:false,data:next})});if(ok){scheduleSync(0);record('task_update','events:'+linked,'agenda',deleted?'Créneau supprimé':'Créneau modifié');queueMicrotask(()=>check(true))}return ok;
 }}
 const row=snapshot().late.find(x=>x.kind===kind&&x.id===id);
 if(row){
   const existing=(kind==='events'?a29Rows():v28Rows(kind)).find(x=>x.id===id)?.data||{};
   const done=kind==='events'?data.status==='Terminé':data.status==='done';
   if(deleted||(!done&&resolved(kind,data))){alert('Une tâche en retard doit être régularisée, pas supprimée ou annulée.');return false}
   // Preserve the original deadline and the confirmed recovery slot during regular edits.
   if(kind==='events')data={...data,date:existing.date,deadline48:existing.deadline48||'',endDate:existing.endDate||'',regularization52:existing.regularization52||null};
   else data={...data,due:existing.due||'',regularization52:existing.regularization52||null};
   const ok=rawWrite(kind,data,id,deleted);
   if(ok){record(done?'complete':'task_update',row.key,'',String(data.status||''),0,data.title||'');if(done){
      const companion=v28Rows('events').find(x=>x.id==='v52-plan:'+kind+':'+id||data.plannedEvent89&&x.id===data.plannedEvent89);
      if(companion)rawWrite('events',{...companion.data,status:'Terminé'},companion.id);
   }queueMicrotask(()=>check())}
   return ok;
 }
 const ok=rawWrite(kind,data,id,deleted);
 if(ok&&kind==='events'&&data.assigned71&&data.status==='Terminé'&&data.plannedEvent89){const companion=a29Rows().find(x=>x.id===data.plannedEvent89);if(companion)rawWrite('events',{...companion.data,status:'Terminé'},companion.id)}
 if(ok&&['events','coaching','grades','formation','report','aiQuestions'].includes(kind))record(data.status==='Terminé'||data.status==='done'?'complete':'task_update',kind+':'+String(id||'new'),String(currentView),deleted?'Suppression':id?'Modification':'Création',0,data.title||'');
 return ok;
};
document.addEventListener('close',e=>{if(e.target.id==='a30dialog'&&agendaTask89){agendaTask89=null;const task=work83&&a29Rows().find(x=>x.id===work83.id);if(task){setTimeout(()=>{if(isStudent())assignedDetail71(task)},0);return}}setTimeout(()=>{if(isStudent())check()},60)},true);
setInterval(()=>{refreshIdentity();if(isStudent()){refreshOverrides().then(()=>check());flushAudit()}},15000);
window.addEventListener('focus',()=>{refreshIdentity();refreshOverrides(true).then(()=>check());flushAudit()});
window.addEventListener('online',()=>{refreshOverrides(true).then(()=>check());flushAudit()});
new MutationObserver(()=>{refreshIdentity()}).observe(document.getElementById('app'),{childList:true});
refreshIdentity();

const idle89=120000;
for(const name of ['pointerdown','keydown','touchstart','scroll'])document.addEventListener(name,()=>{lastInput89=Date.now()},{passive:true,capture:true});
function heartbeat89(){const now=Date.now(),from=tick89;tick89=now;if(!isStudent()||document.hidden||!document.hasFocus()||now-from>60000)return;const ms=Math.max(0,Math.min(now,lastInput89+idle89)-from);if(ms>0)record('view','',String(currentView),'active',ms)}
async function homeTime89(){
 if(!isStudent()||currentView!=='home')return;
 const host=document.querySelector('#app .home66')||document.getElementById('app');let el=document.getElementById('active89');
 if(!el){el=document.createElement('section');el.id='active89';el.className='panel';el.style.cssText='padding:8px 12px;display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px';host.append(el);el.textContent='Temps actif · Chargement…'}
 if(!reading89&&Date.now()-lastRead89>60000){reading89=true;const owner=actor;try{const a=await cloud.loadAudit52(owner);if(actor===owner){audit89=a.weekly||[];lastRead89=Date.now()}}catch{if(actor===owner)el.textContent='Temps actif · Synchronisation indisponible'}finally{reading89=false}}
 if(!lastRead89||!el.isConnected||!isStudent())return;
 const pending=readQueue(actor).map(x=>({...x,eventId:x.id,at:Date.now()})),ev=events88([...audit89,...local89,...pending],[]),now=Date.now(),today=new Date();today.setHours(0,0,0,0);const monday=new Date(today);monday.setDate(today.getDate()-(today.getDay()+6)%7);
 el.textContent='Temps actif · Aujourd’hui '+duration88(active89(ev,+today,now))+' · Semaine '+duration88(active89(ev,+monday,now));
}
setInterval(()=>{heartbeat89();void homeTime89()},30000);
document.addEventListener('visibilitychange',()=>{tick89=Date.now();if(!document.hidden){lastInput89=Date.now();void homeTime89()}});
new MutationObserver(()=>{if(!document.getElementById('active89'))void homeTime89()}).observe(document.getElementById('app'),{childList:true,subtree:true});
