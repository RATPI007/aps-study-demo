/* V72 — notification history, separate per signed-in recipient. */
(()=>{
'use strict';
const union=(...sources)=>globalThis.apsNoticePolicy73.merge(...sources);
function historical(progress,versions,groups){
 const rows=[],add=(id,k,at,title,body,view,target='',day='')=>rows.push({id,k,t:Date.parse(at),title,body,view,target,day});
 const events=[...(progress?.v28Records?.events||[])].sort((a,b)=>String(a.at).localeCompare(String(b.at))),prev=new Map();
 for(const r of events){const d=r.data||{},old=prev.get(r.id);prev.set(r.id,d);if(!d.title)continue;
 const task=!!(d.task47||d.assigned71||d.planSource||d.resourceTask||d.kind==='Rapport / travail à rendre'),last=old?.status;
 if(r.deleted||d.status==='Annulé'){if(!old||last==='Annulé')continue;add('event'+r.id+r.rev,task?1:5,r.at,task?'Tâche annulée':'Événement annulé',d.title,'agenda',r.id,d.date);continue}
 if(d.status==='Terminé'){if(task&&last!=='Terminé')add('done'+r.rev+r.id,2,r.at,'Tâche terminée',d.title,'agenda',r.id,d.date);continue}
 if(old&&['title','date','endDate','time','status','deadline48','request47','pending48','kind'].every(k=>old[k]===d[k]))continue;
 add('event'+r.id+r.rev,task?1:5,r.at,task?(old?'Tâche modifiée':'Nouvelle tâche'):(old?'Événement modifié':'Nouvel événement'),d.title,'agenda',r.id,d.date);
 }
 const coaching=[...(progress?.v28Records?.coaching||[])].sort((a,b)=>String(a.at).localeCompare(String(b.at))),prior=new Map();
 for(const r of coaching){if(r.deleted||!/^\d+-\d+$/.test(r.id))continue;const [i,j]=r.id.split('-').map(Number),d=r.data||{},old=prior.get(r.id);prior.set(r.id,d);const title=groups[i]?.[2]?.[j]?.split('|')[0];if(!title)continue;if(d.status==='done'&&old?.status!=='done')add('coach'+r.rev,2,r.at,'Tâche terminée',title,'tasks33',r.id);else if(d.due&&d.status!=='done'&&d.due!==old?.due)add('coach'+r.rev,1,r.at,'Tâche planifiée',title,'tasks33',r.id)}
 for(const q of progress?.history||[])if(q.total>0)add('q'+q.date,4,q.date,'Résultat du QCM',String(q.title||'Session')+' · '+q.score+'/'+q.total,'history');
 for(const r of coaching)if(!r.deleted&&r.id.startsWith('ia70-attempt-')&&Number.isFinite(r.data?.score))add('ia:'+r.id,4,r.at,'Résultat IA', (window.apsIA70?.modules[r.data.module]?.[0]||'Examen final')+' · '+r.data.score+' %','digital33');
 return union(rows);
}
let owner='',rows=[],reminders=[],nav=null,mode=0,dialog=null,bell=null,lastSync=0,pending=false,again=false,syncError=false;
function cache(){try{localStorage.setItem('aps-notices72-'+owner,JSON.stringify(rows))}catch{}}
function ensure(){const uid=cloudReady&&cloudAuthorized&&cloudUser?.uid||'';if(uid!==owner){owner=uid;rows=[];reminders=[];nav=null;bell=null;lastSync=0;syncError=false;dialog?.close();try{if(uid)rows=union(JSON.parse(localStorage.getItem('aps-notices72-'+uid)||'[]'))}catch{}}return uid}
function badge(){if(bell){const n=rows.filter(x=>!x.read).length;bell.querySelector('b').textContent=n||'';bell.setAttribute('aria-label','Notifications · '+n+' non lues')}}
async function sync(force=false){if(!ensure()||!cloud?.mergeNotices72)return;if(pending){if(force)again=true;return}if(!force&&Date.now()-lastSync<30000)return;pending=true;lastSync=Date.now();const uid=owner;try{const remote=await cloud.mergeNotices72(rows);if(owner===uid&&cloudUser?.uid===uid){rows=union(rows,remote);syncError=false;cache();badge();if(dialog?.open)draw()}}catch{if(owner===uid)syncError=true}finally{pending=false;if(again){again=false;sync(true)}}}
function refresh(progress,live,btn,goTo,active=[]){if(!ensure())return;bell=btn;nav=goTo;reminders=active;const hist=historical(progress,[],V32_GROUPS),ids=new Set(hist.map(x=>x.id));rows=union(rows,hist,live.filter(x=>ids.has(x.id)||x.k===3||x.id?.startsWith('task')));cache();badge();sync()}
const getOwnDialog=()=>dialog,getOwnRows=()=>rows,getOwnReminders=()=>reminders,getOwnMode=()=>mode;
function draw(state=null){const readOnly=!!state,dialog=state?.dialog||getOwnDialog(),rows=state?.rows||getOwnRows(),reminders=state?.reminders||getOwnReminders(),mode=state?.mode??getOwnMode();if(!dialog)return;const n=rows.filter(x=>!x.read).length;let html='<div class="a29top"><strong>Notifications</strong><button data-a="close" aria-label="Fermer">×</button></div><div class="r tabs46"><button data-a="all" class="'+(mode===0?'sel':'')+'">Toutes</button><button data-a="new" class="'+(mode===1?'sel':'')+'">Non lues ('+n+')</button><button data-a="rem" class="'+(mode===2?'sel':'')+'">Rappels ('+reminders.length+')</button></div>';
 if(!readOnly&&bell?.id==='bell46')html+='<button data-a="settings">Réglages des notifications</button>';if(!readOnly&&mode!==2&&n)html+='<button data-a="read">Tout marquer comme lu</button>';
 if(mode===2){html+=reminders.map((x,i)=>'<button class="item" data-r="'+i+'"><strong>'+esc(x.title)+'</strong><small>'+esc(x.body)+'</small></button>').join('')||'<p>Aucun rappel actif.</p>'}
 else{let group='';for(const x of rows){if(mode===1&&x.read)continue;const d=new Date(x.t),day=a29ISO(d);if(day!==group){group=day;html+='<p><small>'+esc(day===a29ISO(new Date())?'Aujourd’hui':day===a29ISO(a29Add(new Date(),-1))?'Hier':d.toLocaleDateString('fr-CH',{day:'numeric',month:'long',year:'numeric'}))+'</small></p>'}
 html+='<button class="item '+(!x.read?'fresh':'')+'" data-id="'+esc(x.id)+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.body)+'</small></span><time>'+(!x.read?'● ':'')+esc(d.toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'}))+'</time></button>'}if(!group)html+='<p>'+ (mode===1?'Tout est lu.':'Aucune notification.')+'</p>'}
 dialog.innerHTML=html+'<small>Historique sur 12 mois · seuls les nouveaux événements alimentent le compteur. Les rappels actifs restent dans Rappels.</small>'+(!readOnly&&syncError?'<p>Synchronisation indisponible : historique local conservé.</p>':'');
}
function open(){if(!ensure()||!nav)return;if(!dialog){dialog=document.createElement('dialog');dialog.id='box72';dialog.className='notice72';document.body.append(dialog);dialog.onclick=e=>{const b=e.target.closest('button');if(!b||!ensure())return;const a=b.dataset.a;if(a==='close')return dialog.close();if(a==='settings'){dialog.close();if(window.v76NotifyView)go('notify76');else notice46.settings();return}if(a==='all')mode=0;if(a==='new')mode=1;if(a==='rem')mode=2;if(a==='read'){rows=rows.map(x=>({...x,read:true}));cache();badge();sync(true)}if(b.dataset.id){const x=rows.find(r=>r.id===b.dataset.id);if(x){x.read=true;cache();badge();sync(true);dialog.close();nav(x);return}}if(b.dataset.r!==undefined){const x=reminders[Number(b.dataset.r)];if(x){dialog.close();nav(x);return}}draw()}}
 mode=0;draw();dialog.showModal();sync(true)}
let mirrorDialog;
function openMirror(rows,reminders,nav){
 if(mirrorDialog?.open)mirrorDialog.close();
 const d=document.createElement('dialog');d.id='box72';d.className='notice72';mirrorDialog=d;
 const state={dialog:d,rows:union(rows),reminders,mode:0};
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(a==='close')return d.close();if(a==='all')state.mode=0;if(a==='new')state.mode=1;if(a==='rem')state.mode=2;
 const item=b.dataset.id?state.rows.find(x=>x.id===b.dataset.id):b.dataset.r!==undefined?state.reminders[Number(b.dataset.r)]:null;
 if(item){d.close();nav(item);return}draw(state)};
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw(state);d.showModal();
}
window.apsNotices72={refresh,open,union,historical,openMirror};
const style=document.createElement('style');style.textContent='#box72{width:min(94vw,500px);max-height:80dvh;overflow:auto;border:1px solid var(--v33line);border-radius:18px;padding:16px;background:var(--v33card);color:var(--v33text)}#box72 .tabs46{display:flex;gap:5px;margin:10px 0}#box72 .sel{font-weight:700;border-color:#0a84ff}#box72 .item{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;gap:10px;padding:10px;margin:4px 0;border-radius:10px}#box72 .item small{display:block}#box72 .fresh{border-left:3px solid #0a84ff}#box72 time{white-space:nowrap;font-size:11px}';document.head.append(style);
})();
