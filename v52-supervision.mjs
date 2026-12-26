// V53, supervision. Never copies remote progress into S or local progress.
// Identity check only controls navigation; Firestore rules are the authorization boundary.
import {supervisionSnapshot,restriction52,popupModel64,freshTasks83} from './v52-policy.mjs?v=89';
import {readTarget,rememberTarget,forgetTarget} from './v53-supervision-storage.mjs?v=64';
import * as studentView58 from './v53-student-view.mjs?v=83';
import {categories71,validateAssignment71} from './v71-assigned.mjs?v=71';
import {events88,sessions88,summary88,duration88,ago88,day88,activityCard90,renderActive90} from './v88-activity.mjs?v=90';
import {toFill76,dayRows76,daySummary76,answer76,tone76,hours76,shiftDay76,isSlot76,cleanTitle83} from './v76-day.mjs?v=83';
import {openControl92} from './v92-access.mjs?v=92';
const {projectStudent}=studentView58;
const pedagogicalNotices57=studentView58.pedagogicalNotices57||(()=>[]);
const HK_FINGERPRINT='7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e';
const hex = bytes => Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function isHK(){
  const id=cloudReady&&cloudAuthorized&&cloudUser?.uid;
  if(!id||!crypto.subtle)return false;
  const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)));
  return cloudReady&&cloudAuthorized&&cloudUser?.uid===id&&hash===HK_FINGERPRINT;
}
let role71='',roleOwner71='',parentTarget71='',roleChecked71=0;
async function isSupervisor71(){
 const owner=cloudReady&&cloudAuthorized&&cloudUser?.uid;
 if(!owner)return false;
 if(await isHK()){role71='HK';roleOwner71=owner;parentTarget71='';return true}
 if(roleOwner71===owner&&Date.now()-roleChecked71<30000)return role71==='parent';
 let access=null;try{access=await cloud.supervisorAccess71()}catch{}
 if(cloudUser?.uid!==owner||!cloudReady||!cloudAuthorized)return false;
 roleOwner71=owner;roleChecked71=Date.now();role71=access?.role==='parent'?'parent':'';parentTarget71=access?.target||'';
 return role71==='parent';
}
const hexBytes63=s=>Uint8Array.from(s.match(/../g).map(x=>parseInt(x,16)));
async function target63(owner){
 if(cloudUser?.uid!==owner||!await isSupervisor71())throw Error('Accès supervision requis');
 if(role71==='parent')return parentTarget71;
 const material=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('APS Study HK target v63:'+owner));
 const key=await crypto.subtle.importKey('raw',material,{name:'AES-GCM'},false,['decrypt']);
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:hexBytes63('4d3bfc052ac7d98d6a222962')},key,hexBytes63('b5a363ad68e7283c6d7d985bbb94ca1bb6cdca9f908878472eee52c367ea2e5bd8eb3a3e894f729296f5036d'));
 if(cloudUser?.uid!==owner||!await isHK())throw Error('Compte changé');
 return new TextDecoder().decode(bytes);
}
const storage53=()=>{let p,s;try{p=localStorage}catch{}try{s=sessionStorage}catch{}return [p,s]};
function titleFor(id){const [i,j]=id.split('-').map(Number);return V32_GROUPS[i]?.[2]?.[j]?.split('|')[0]||null;}
const status53={done:'Terminée',todo:'À faire',doing:'En cours',waiting:'En attente',blocked:'Bloquée',na:'Non applicable',confirm:'À confirmer'};
const mirror53=p=>({...projectStudent(p,V32_GROUPS,V35_LESSONS,a29ISO(new Date()),[...a37Official,a42ResourceTask],a29Occurs),ai70:window.apsIA70.summary(p)});
function aiLabel53(m){try{return ai51(a29ISO(new Date()),m.coaching,m.aiDone,m.ai.length)[0]}catch{return 'Activité à actualiser'}}
function timeLabel61(t){if(!t||!Number.isFinite(t.ms))return 'Non chronométré';return duration49(t.ms)}
function aiMarkup53(m,detail=false){
 const pct=Math.round(100*m.aiDone/Math.max(1,m.ai.length)),tracked=m.ai.filter(t=>t.timing?.ms!==null&&t.timing?.ms!==undefined),total=tracked.reduce((a,t)=>a+t.timing.ms,0),brief='<div class="v33row">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+m.aiDone+'/'+m.ai.length+' apprentissages terminés</small><small>'+esc(aiLabel53(m))+'</small><span class="v43bar"><i style="width:'+pct+'%"></i></span></span></div><div class="v33grid"><div class="v33tile"><small>Expériences réalisées</small><strong>'+m.experiences+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Compétences consolidées</small><strong>'+m.mastered+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Temps chronométré</small><strong>'+(tracked.length?esc(duration49(total)):'Non mesuré')+'</strong><small>'+tracked.length+'/'+m.ai.length+' apprentissages chronométrés</small></div></div>';
 if(!detail)return brief;
 const fmt=t=>t==null?'—':new Date(t).toLocaleString('fr-CH');
 return brief+'<h3>Apprentissages et exercices</h3><small>Durée : sessions chronométrées terminées uniquement. Les activités non chronométrées ne peuvent pas être reconstituées.</small>'+m.ai.map(t=>{const k=m.skills[t.j]||{},tm=t.timing||{},label=status53[t.status]||t.status;
 return '<details class="v32task ia61"><summary><strong>'+esc(t.title)+'</strong><small> · '+esc(label)+' · '+esc(timeLabel61(tm))+'</small></summary><div class="v33grid"><div class="v33tile"><small>Temps chronométré</small><strong>'+esc(timeLabel61(tm))+'</strong><small>'+(tm.sessions||0)+' session(s) terminée(s)</small></div><div class="v33tile"><small>Terminée le</small><strong>'+esc(fmt(tm.completed))+'</strong></div></div>'+(tm.activeSince!=null?'<p>Chronomètre ouvert depuis '+esc(fmt(tm.activeSince))+' · durée en cours non confirmée.</p>':'')+'<p><small>Première ouverture : '+esc(fmt(tm.firstOpened))+' · Premier démarrage : '+esc(fmt(tm.firstStarted))+'</small></p>'+lessonMarkup61(t.j,k.practiceText||'',true)+(k.practiceAt?'<small>Expérience enregistrée le '+esc(new Date(k.practiceAt).toLocaleString('fr-CH'))+'</small>':'')+'<p><small>Cartes consolidées : '+(k.mastered||0)+'/2</small></p><details><summary>Historique des mesures</summary>'+((tm.timeline||[]).map(e=>'<p>'+esc(e.label)+' · '+esc(fmt(e.at))+'</p>').join('')||'<p>Aucune mesure enregistrée.</p>')+'</details></details>';
 }).join('');
}
function items53(items){return items.length?items.map(t=>'<div class="v32task"><strong>'+esc(t.title||'Tâche')+'</strong><p>'+[status53[t.status],t.sub||t.due||t.date].filter(Boolean).map(esc).join(' · ')+'</p></div>').join(''):'<p>Aucun élément.</p>'}
function taskDetail61(t){
 const tm=t.timing||{},fmt=x=>x==null?'—':new Date(x).toLocaleString('fr-CH');
 return '<details class="v32task"><summary><strong>'+esc(t.title||'Tâche')+'</strong><small> · '+esc(status53[t.status]||t.status||'')+' · '+esc(timeLabel61(tm))+'</small></summary><p>Échéance : '+esc(t.due?date55(t.due):'Non fixée')+' · Terminée : '+esc(fmt(tm.completed))+'</p><p>Temps chronométré : '+esc(timeLabel61(tm))+' · '+(tm.sessions||0)+' session(s)</p>'+(tm.activeSince!=null?'<p>Chronomètre ouvert depuis '+esc(fmt(tm.activeSince))+'</p>':'')+(t.description?'<p>'+esc(t.description)+'</p>':'')+(t.comment?'<h4>Commentaire de réalisation</h4><p>'+esc(t.comment)+'</p>':'<small>Aucun commentaire enregistré.</small>')+'<details><summary>Historique</summary>'+((tm.timeline||[]).map(e=>'<p>'+esc(e.label)+' · '+esc(fmt(e.at))+'</p>').join('')||'<p>Pas de mesure disponible.</p>')+'</details></details>';
}
function overview53(m,snap){
 return '<div class="v33grid"><button class="v33tile" data-tab61="ai"><small>Apprentissages IA terminés</small><strong>'+m.aiDone+'/'+m.ai.length+'</strong></button><button class="v33tile" data-tab61="tasks"><small>Tâches en retard</small><strong>'+snap.late.length+'</strong></button><button class="v33tile" data-tab61="results"><small>QCM · 7 jours</small><strong>'+snap.weeklySessions+'</strong></button><button class="v33tile" data-tab61="results"><small>Notes officielles enregistrées</small><strong>'+m.grades.length+'</strong></button></div><h3>Priorités et échéances</h3><section class="v33list">'+items53(priorities51(m.priorities,a29ISO(new Date())))+'<button class="v33link" data-tab61="tasks">Toutes les tâches ›</button></section><section class="v33list"><strong>Prochaine échéance</strong>'+items53(m.next?[m.next]:[])+'</section>';
}

// V88 — Journal HK refait (demande HK du 19.12) : « Activité » = seulement les traces de Youssef (ouvertures de l'app,
// écrans, QCM, temps passé), sans tâches ni actions. Chaque onglet tient sur l'écran : pages fixes, pas de zoom.
let tab88='activity',day88sel='',session88=-1,page88={};
const viewNames88={home:'Accueil',agenda:'Agenda',tasks33:'Tâches',category33:'Tâches',study:'Étudier',revise:'Réviser',reviseFull:'Révision complète',reviseExpress:'Révision express',reviseTools:'Outils de révision',aps1Menu:'APS 1',aps3Menu:'APS 3',aps1Detail:'APS 1 · chapitre',aps3Detail:'APS 3 · chapitre',setup:'QCM libre',tests:'Examens blancs',levels:'Parcours QCM',errors:'Mes erreurs',history:'Historique QCM',chapters:'Chapitres',bilan:'Résultats',review33:'Mon bilan',digital33:'Intelligence artificielle',aiHistory34:'Questions IA',courses:'Cours',flash:'Flashcards',more:'Plus',notify76:'Notifications',backup:'Sauvegarde',stats49:'Mon organisation',vacances:'Vacances',releaseHistory39:'Nouveautés',formation:'Formation',goals33:'Objectifs',qcm:'QCM',exam:'Examen',quiz:'QCM'};
const viewName88=v=>viewNames88[v]||'Autre écran';
function tabs88(root,make){
 root.innerHTML='<div class="v53switch tabs82" role="tablist" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+[['activity','Activité'],['suivi','Suivi du jour'],['derog','Dérogations']].map(([k,l])=>'<button type="button" role="tab" data-t88="'+k+'" aria-pressed="'+(tab88===k)+'">'+l+'</button>').join('')+'</div><div id="tab88" class="fit80keep"></div>';
 const host=root.querySelector('#tab88');
 const show=k=>{tab88=k;for(const b of root.querySelectorAll('[data-t88]'))b.setAttribute('aria-pressed',String(b.dataset.t88===k));host.replaceChildren(make[k]());fitAll88(host)};
 for(const b of root.querySelectorAll('[data-t88]'))b.onclick=()=>show(b.dataset.t88);
 show(make[tab88]?tab88:'activity');
}
// Pages : autant de lignes que l'écran en contient, calculé une fois par liste (pas d'agrandissement en cours de route).
const over88=()=>document.documentElement.scrollHeight-innerHeight;
function pages88(list,rows,key){
 list.dataset.fit80pg='1';const pager=document.createElement('div');pager.className='pager88';list.after(pager);
 let per=page88[key]?.per||rows.length,page=Math.min(page88[key]?.page||0,Math.max(0,Math.ceil(rows.length/per)-1));
 const draw=()=>{const n=Math.max(1,Math.ceil(rows.length/per));page=Math.min(page,n-1);list.replaceChildren(...rows.slice(page*per,page*per+per));for(const r of list.children)r.dataset.fit80row='1';
  pager.hidden=n<2;pager.innerHTML='<button type="button" aria-label="Page précédente"'+(page?'':' disabled')+'>‹</button><span>'+(page+1)+' / '+n+'</span><button type="button" aria-label="Page suivante"'+(page<n-1?'':' disabled')+'>›</button>';
  pager.children[0].onclick=()=>{page--;page88[key]={per,page};draw()};pager.children[2].onclick=()=>{page++;page88[key]={per,page};draw()}};
 list._fit88=()=>{if(page88[key]?.per)return draw();per=rows.length;draw();while(per>1&&over88()>1){per--;draw()}page88[key]={per,page}};
 draw();
}
function fitAll88(host){requestAnimationFrame(()=>{for(const l of host.querySelectorAll('[data-fit80pg]'))l._fit88?.()})}
function row88(html,attrs=''){const b=document.createElement(attrs?'button':'div');b.className='v33row row88';if(attrs){b.type='button';b.dataset.s88=attrs}b.innerHTML=html;return b}
function activity88(audit,progress){
 const wrap=document.createElement('section');wrap.className='act88';const now=Date.now();
 if(!audit){wrap.innerHTML='<p>Journal indisponible pour le moment (connexion ou règles Firebase). Réessaie avec ↻.</p>';return wrap}
 const sessions=sessions88(events88([...(audit.weekly||[]),...(audit.recent||[])],progress?.history)),sum=summary88(sessions,now),today=day88(now);
 if(!day88sel||!sum.week.some(d=>d.day===day88sel))day88sel=today;
 const max=Math.max(...sum.week.map(d=>d.ms),1),recent=sum.last&&now-sum.last<15*60000;
 wrap.innerHTML='<div class="panel last88"><span class="dot88'+(recent?' on':'')+'"></span><span class="v33label"><small>Dernière activité</small><strong>'+(sum.last?esc(ago88(sum.last,now)):'Aucune activité')+'</strong></span><small>'+(sum.last?esc(new Date(sum.last).toLocaleString('fr-CH',{weekday:'short',hour:'2-digit',minute:'2-digit'})):'')+'</small></div>'
 +'<div class="stats88"><p><strong>'+sum.activeDays+'/7</strong><small>jours actifs</small></p><p><strong>'+(sum.ms?esc(duration88(sum.ms)):'0')+'</strong><small>temps actif mesuré · 7 j</small></p><p><strong>'+sum.count+'</strong><small>sessions · 7 j</small></p></div>'
 +'<div class="week88" role="group" aria-label="7 derniers jours">'+sum.week.map(d=>{const dt=new Date(d.day+'T12:00');return '<button type="button" data-day88="'+d.day+'" aria-pressed="'+(d.day===day88sel)+'" aria-label="'+esc(dt.toLocaleDateString('fr-CH',{weekday:'long',day:'numeric'}))+' : '+(d.ms?esc(duration88(d.ms)):'aucune activité')+'"><i style="height:'+(d.ms?Math.max(8,Math.round(44*d.ms/max)):3)+'px"></i><small>'+esc(dt.toLocaleDateString('fr-CH',{weekday:'narrow'}))+'</small></button>'}).join('')+'</div><div id="day88"></div>';
 for(const b of wrap.querySelectorAll('[data-day88]'))b.onclick=()=>{day88sel=b.dataset.day88;session88=-1;const next=activity88(audit,progress);wrap.replaceWith(next);fitAll88(next)};
 const box=wrap.querySelector('#day88'),day=sum.week.find(d=>d.day===day88sel),label=day.day===today?'Aujourd’hui':new Date(day.day+'T12:00').toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'});
 const hm=t=>new Date(t).toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'});
 const s=day.sessions[session88];
 if(s){
  box.innerHTML='<div class="head88"><button type="button" data-back88>‹ '+esc(label)+'</button><small>'+esc(hm(s.start))+' – '+esc(hm(s.end))+' · '+esc(duration88(s.ms))+'</small></div><section class="v33list list88"></section>';
  box.querySelector('[data-back88]').onclick=()=>{session88=-1;const next=activity88(audit,progress);wrap.replaceWith(next);fitAll88(next)};
  const visible=s.steps.filter(x=>x.kind!=='active');const rows=(visible.length?visible:[{kind:'view',view:s.steps[0]?.view,t:s.start,ms:0}]).map(x=>row88('<time>'+esc(hm(x.t))+'</time><span class="v33label"><strong>'+esc(x.kind==='open'?'Ouvre l’application':x.kind==='qcm'?'QCM terminé : '+x.title:x.kind==='view'?viewName88(x.view):([['complete','Tâche terminée'],['plan','Tâche planifiée'],['task_update','Action']].find(y=>y[0]===x.kind)?.[1]||'Action')+(x.action?' · '+x.action:'')+(x.title?' · '+x.title:''))+'</strong>'+(x.kind==='qcm'&&Number.isFinite(x.score)&&x.total>0?'<small>'+x.score+'/'+x.total+'</small>':'')+'</span><small class="dur88">'+''+'</small>'));
  pages88(box.querySelector('.list88'),rows,'s:'+s.start);
 }else{
  box.innerHTML='<div class="head88"><strong>'+esc(label)+'</strong><small>'+(day.sessions.length?day.sessions.length+' session'+(day.sessions.length>1?'s':'')+' · '+esc(duration88(day.ms)):'')+'</small></div><section class="v33list list88"></section>';
  const rows=day.sessions.map((x,i)=>{const names=[...new Set(x.steps.filter(y=>y.kind==='view').map(y=>viewName88(y.view)))];return row88('<time>'+esc(hm(x.start))+'</time><span class="v33label"><strong>'+esc(x.device||'Non identifié')+' · '+(x.measured?esc(duration88(x.ms)):'durée non mesurée')+(x.opened?' · ouverture':'')+'</strong><small>'+esc(names.slice(0,3).join(', ')+(names.length>3?' +'+(names.length-3):'')||'Accueil')+(x.qcm?' · '+x.qcm+' QCM':'')+'</small></span>'+v33Chevron(),String(i))});
  const list=box.querySelector('.list88');if(!rows.length)list.innerHTML='<p class="v33row">Aucune activité ce jour-là.</p>';else pages88(list,rows,'d:'+day.day);
  for(const b of rows)b.onclick=()=>{session88=Number(b.dataset.s88);const next=activity88(audit,progress);wrap.replaceWith(next);fitAll88(next)};
 }
 return wrap;
}

function suivi88(events){
 const el=suivi76(events),rows=[...el.querySelectorAll(':scope>.row76')];
 if(rows.length){const list=document.createElement('div');list.className='list88s';rows[0].before(list);pages88(list,rows,'suivi:'+(suiviDay76||''))}
 for(const b of el.querySelectorAll('[data-d76]')){const old=b.onclick;b.onclick=()=>{old();const next=suivi88(events);el.replaceWith(next);fitAll88(next)}}
 return el;
}
const css88=document.createElement('style');css88.textContent='.top88{display:flex;justify-content:space-between;align-items:center;margin:-10px 0 0}.top88 small{color:var(--v33sub,#8e8e93)}.top88 button{min-width:36px;min-height:32px;border-radius:50%;padding:0}#tab88{margin-top:8px}.act88 .last88{display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 8px}.act88 .last88 .v33label{flex:1}.act88 .last88 strong{font-size:17px}.dot88{width:10px;height:10px;border-radius:50%;background:#8e8e93;flex:none}.dot88.on{background:#34c759}.stats88{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 8px}.stats88 p{margin:0;padding:8px 10px;border-radius:12px;background:var(--v33card,#fff);display:flex;flex-direction:column}.stats88 strong{font-size:17px}.stats88 small{color:var(--v33sub,#8e8e93);font-size:11px}.week88{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;padding:8px;border-radius:12px;background:var(--v33card,#fff);margin:0 0 8px}.week88 button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:68px;padding:4px 0;border:0;border-radius:8px;background:transparent;min-height:0}.week88 i{display:block;width:60%;border-radius:4px;background:#0a84ff55}.week88 button[aria-pressed=true]{background:#0a84ff18}.week88 button[aria-pressed=true] i{background:#0a84ff}.week88 small{font-size:11px;color:var(--v33sub,#8e8e93)}.head88{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:2px 2px 4px}.head88 button{border:0;background:transparent;color:#0a84ff;padding:4px 0;min-height:0;font-weight:600}.head88 small{color:var(--v33sub,#8e8e93)}.row88{display:flex;align-items:center;gap:10px;width:100%;text-align:left;min-height:48px;padding:6px 12px}.row88 time{width:42px;flex:none;font-variant-numeric:tabular-nums;color:var(--v33sub,#8e8e93);font-size:13px}.row88 .v33label{flex:1;min-width:0}.row88 small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.dur88{flex:none;color:var(--v33sub,#8e8e93)}.pager88{display:flex;justify-content:center;align-items:center;gap:14px;margin:6px 0 0}.pager88 button{min-width:40px;min-height:32px;padding:0}.pager88 span{font-size:13px;color:var(--v33sub,#8e8e93)}.derog88{padding:4px 2px}.derog88 form{display:grid;gap:6px;margin:8px 0;padding:10px;border-radius:12px;background:var(--v33card,#fff)}';document.head.append(css88);
let suiviDay76='';
function tasks78(events){
 const today=a29ISO(new Date()),rows=events.filter(x=>{const d=x.data;return (d.assigned71||['Karim','Parents'].includes(d.request47))&&d.status!=='Annulé'&&!(d.status==='Terminé'&&(d.doneAt78||'')<shiftDay76(today,-7))});
 const open=x=>x.data.status!=='Terminé'&&!x.data.note78&&(x.data.pending48||!x.data.date);
 rows.sort((a,b)=>Number(open(b))-Number(open(a))||Number(a.data.status==='Terminé')-Number(b.data.status==='Terminé')||String(due48(a.data)||'9').localeCompare(String(due48(b.data)||'9')));
 if(!rows.length)return '';
 const waiting=rows.filter(open).length;
 return '<h4>Tâches demandées'+(waiting?' · <span class="soon76">'+waiting+' pas encore traitée'+(waiting>1?'s':'')+'</span>':'')+'</h4>'+rows.slice(0,6).map(x=>{const d=x.data,t=d.status==='Terminé'?'ok':open(x)?'':'part';return '<div class="row76"><span class="time76">'+esc(due48(d)?date55(due48(d)).slice(0,5):'—')+'</span><i class="bar76" style="background:'+(t==='ok'?'#1f8f4e':t==='part'?'#d97a0b':'#91a2bc')+'"></i><span class="txt76"><strong>'+esc(d.title)+'</strong><small'+(open(x)?' class="soon76"':'')+'>'+esc(treat78(d))+'</small></span>'+mark76(d)+'</div>'}).join('')+(rows.length>6?'<p><small>+ '+(rows.length-6)+' autres dans Tâches.</small></p>':'');
}
function suivi76(events){
 const wrap=document.createElement('section');wrap.className='panel suivi76';
 const draw=()=>{
  const today=a29ISO(new Date()),day=suiviDay76||shiftDay76(today,-1),rows=dayRows76(events,day,a29Occurs),sum=daySummary76(rows),wait=day<today?rows.filter(x=>isSlot76(x)&&(!x.data.status||x.data.status==='Prévu')).length:0;
  wrap.innerHTML='<div class="a29top"><button type="button" data-d76="-1" aria-label="Jour précédent">‹</button><h3>Suivi · '+esc(fmt76(day,{weekday:'long',day:'numeric',month:'long'}))+'</h3><button type="button" data-d76="1" aria-label="Jour suivant"'+(day>=today?' disabled':'')+'>›</button></div>'+
  '<div class="stats76"><p><small>Créneaux renseignés</small><strong>'+sum.filled+' / '+sum.slots+'</strong></p><p><small>Temps réalisé</small><strong>'+hours76(sum.doneMinutes)+'</strong>'+(sum.partMinutes?'<small>+ '+hours76(sum.partMinutes)+' en partie</small>':'')+'</p></div>'+
  (rows.length?rows.map(x=>{const d=x.data,note=d.report76||d.comment47||'',open=isSlot76(x)&&(!d.status||d.status==='Prévu')&&day<today;return '<div class="row76"><span class="time76">'+slot76(d)+'</span><i class="bar76" style="background:'+esc(a29Color(d.kind))+'"></i><span class="txt76"><strong>'+esc(d.title)+'</strong><small'+(open?' class="soon76"':'')+'>'+(open?'Pas encore renseigné':esc(d.status||'Prévu'))+(note?' · « '+esc(note)+' »':'')+'</small></span>'+mark76(d)+'</div>'}).join(''):'<p>Aucun créneau ce jour-là.</p>')+
  (wait?'<p><small>'+wait+' créneau'+(wait>1?'x':'')+' à renseigner par Youssef : il le voit en haut de son accueil.</small></p>':'')+tasks78(events);
  for(const b of wrap.querySelectorAll('[data-d76]'))b.onclick=()=>{suiviDay76=shiftDay76(day,Number(b.dataset.d76));if(suiviDay76>today)suiviDay76=today;draw()};
 };
 draw();return wrap;
}
async function supervision(section='journal',replay=false){
 if(!await isHK()||!leavePreview68())return;
 const owner=cloudUser.uid;
 currentView='supervision53';if(!replay)v33Track('supervision53');navUpdate('more');
 v33Shell('Activité de Youssef','<div class="top88"><small id="v88stamp">Chargement…</small><button type="button" id="v53refresh" aria-label="Actualiser">↻</button></div><div id="v52report" role="status"></div>');
 const root=document.getElementById('v52report'),refresh=document.getElementById('v53refresh');

 let generation=0;
 refresh.onclick=()=>fetchReport();
 async function fetchReport(){
   const n=++generation;
   if(!await isHK()||cloudUser?.uid!==owner||!root.isConnected||n!==generation)return;
   root.textContent='Chargement…';document.getElementById('v88stamp')&&(document.getElementById('v88stamp').textContent='Chargement…');
   try{
     const target=await target63(owner);
     const remote=await cloud.loadSupervision(target);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     if(!remote.progress){root.textContent='Aucune progression enregistrée.';return}
     const snapshot=supervisionSnapshot(remote.progress,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]);
     root.textContent='Chargement du journal…';
     const audited=await Promise.allSettled([cloud.loadAudit52(target),cloud.loadOverrides52(target)]);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     const audit=audited[0].status==='fulfilled'?audited[0].value:null,stamp=document.getElementById('v88stamp');
     if(stamp)stamp.textContent='Mis à jour à '+new Date().toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'});
     const panel=document.createElement('div');panel.className='derog88';
     tabs88(root,{activity:()=>activity88(audit,remote.progress),suivi:()=>suivi88(studentView58.latestRows(remote.progress?.v28Records?.events)),derog:()=>panel});
     if(audited[1].status!=='fulfilled'){const note=document.createElement('p');note.textContent='Dérogations indisponibles : règles Firebase supplémentaires nécessaires.';panel.append(note);return}
     const overrides=audited[1].value,active=restriction52(snapshot,overrides);
     const p=document.createElement('p');p.className='muted';p.textContent=active.critical.length+' tâche(s) critique(s) non couvertes. Une dérogation ne change jamais l’échéance et ne valide pas la tâche.';panel.append(p);
     for(const row of active.pending.filter(x=>!x.planned||x.critical)){
       const f=document.createElement('form');const label=document.createElement('strong');label.textContent=row.title;f.append(label);
       const reason=document.createElement('textarea');reason.placeholder='Justification obligatoire';reason.required=true;reason.maxLength=1000;f.append(reason);
       const hours=document.createElement('select');for(const h of [1,4,12,24]){const opt=document.createElement('option');opt.value=String(h);opt.textContent=h+' h';hours.append(opt)}f.append(hours);
       const submit=document.createElement('button');submit.textContent='Autoriser temporairement';submit.className='primary';f.append(submit);
       f.onsubmit=async e=>{e.preventDefault();if(!reason.value.trim()||!await isHK()||cloudUser?.uid!==owner||!root.isConnected)return;submit.disabled=true;try{await cloud.grantOverride52(target,row.key,reason.value,Number(hours.value));await fetchReport()}catch{submit.disabled=false;alert('Impossible d’enregistrer la dérogation.')}};
       panel.append(f);
     }
     const hist=document.createElement('details'), label=document.createElement('summary');label.textContent='Historique des dérogations';hist.append(label);
     for(const o of overrides){const p=document.createElement('p');p.textContent=new Date(o.at).toLocaleString('fr-CH')+' · '+(snapshot.late.find(x=>x.key===o.taskKey)?.title||'Tâche')+' · '+(o.expiresAt>Date.now()?'Active':'Expirée')+' · '+o.reason;hist.append(p)}panel.append(hist);
   }catch(e){if(n===generation&&root.isConnected&&cloudUser?.uid===owner)root.textContent='Impossible de charger le profil associé. Vérifie la connexion et les autorisations Firebase, puis réessaie.'}
 }
 fetchReport();
}
const originalMore=more;
more=function(){
 originalMore();
 const initial=cloudUser?.uid, host=document.querySelector('#app .v33wrap');
 if(!host)return;
 isHK().then(allowed=>{
   if(!allowed||mirrorMode55||cloudUser?.uid!==initial||!host.isConnected||currentView!=='more')return;
   const section=document.createElement('section');
   section.className='v33list';
   const button=document.createElement('button');
   button.className='v33row'; button.textContent='Supervision HK ›';button.onclick=()=>supervision();
   section.append(button);host.prepend(section);
 }).catch(()=>{});
};

const originalHome=home, originalGo55=go;
let mirrorRequest63=0,mirrorQuote63='',homeGeneration53=0,mirrorOwner55='',remote55=null,mirrorMode55=false,mirrorTab55='official',mirrorNotices79=[],reviewTab79='practice',noticeAll79=false;
let mirrorWatch74=null,mirrorTarget74='',mirrorVersion74=0,mirrorRequested74=0,mirrorPending74=false,mirrorRefreshTask74=null,mirrorLast74=0;
function stopMirrorWatch74(){
  mirrorWatch74?.();mirrorWatch74=null;mirrorTarget74='';mirrorPending74=false;mirrorRequested74=0;mirrorLast74=0;
}
function startMirrorWatch74(owner,target,version){
  stopMirrorWatch74();mirrorTarget74=target;mirrorVersion74=version??0;mirrorLast74=Date.now();
  if(typeof cloud.watchProgress!=='function')return;
  try{mirrorWatch74=cloud.watchProgress(target,v=>{
    if(!mirrorMode55||cloudUser?.uid!==owner||mirrorTarget74!==target||v===mirrorVersion74)return;
    mirrorRequested74=Math.max(mirrorRequested74,v);mirrorPending74=true;void refreshMirror74();
  },()=>{if(mirrorOwner55===owner&&mirrorTarget74===target){mirrorWatch74?.();mirrorWatch74=null;mirrorPending74=true;}});}catch{mirrorPending74=true;}
}
function mirrorBusy74(){return document.hidden||session?.active||session?.preview||document.querySelector('dialog[open]')||document.activeElement?.matches?.('input,textarea,select');}
async function refreshMirror74(){
  if(!mirrorMode55||!cloudReady||!cloudAuthorized||cloudUser?.uid!==mirrorOwner55||!mirrorTarget74){stopMirrorWatch74();return;}
  if(mirrorBusy74()||!currentView.startsWith('mirror55:')){mirrorPending74=true;return;}
  if(mirrorRefreshTask74)return mirrorRefreshTask74;
  const owner=mirrorOwner55,target=mirrorTarget74,request=mirrorRequest63;
  mirrorRefreshTask74=(async()=>{
    try{
      if(!await isSupervisor71())return;
      const r=await cloud.loadSupervision(target);
      if(!mirrorMode55||!cloudReady||cloudUser?.uid!==owner||mirrorOwner55!==owner||mirrorTarget74!==target||request!==mirrorRequest63||!await isSupervisor71())return;
      if(!r.progress||mirrorBusy74()||!currentView.startsWith('mirror55:')){mirrorPending74=true;return;}
      const changed=JSON.stringify(remote55)!==JSON.stringify(r.progress);
      remote55=r.progress;if(r.notices72)mirrorNotices79=r.notices72;mirrorVersion74=r.version??mirrorVersion74;mirrorLast74=Date.now();mirrorPending74=mirrorVersion74<mirrorRequested74;
      if(changed){const view=currentView.slice('mirror55:'.length);if(['home','agenda','tasks33','bilan','digital33','stats49','current','late','missing','formation','review33','more','notify76'].includes(view))mirrorPage55(view,false);}
    }catch{mirrorPending74=true;mirrorLast74=Date.now();}
    finally{mirrorRefreshTask74=null;}
  })();return mirrorRefreshTask74;
}
function requestMirrorRefresh74(){if(mirrorMode55){mirrorPending74=true;void refreshMirror74();}}
if(typeof window!=='undefined'){
 window.addEventListener('focus',requestMirrorRefresh74);
 window.addEventListener('pageshow',requestMirrorRefresh74);
 window.addEventListener('online',requestMirrorRefresh74);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestMirrorRefresh74();});
 setInterval(()=>{
  if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55){if(mirrorTarget74)stopMirrorWatch74();return;}
  if(mirrorBusy74())return;
  if(mirrorPending74||!mirrorWatch74&&Date.now()-mirrorLast74>=30000)void refreshMirror74();
 },15000);
}

function hkToolbar64(){return role71==='HK'?'<button type="button" class="hk66journal" data-hk64="journal">Journal HK ›</button><button type="button" class="hk66journal" data-access92>🔒 Accès</button>':''}
function bindHK64(host){for(const b of host.querySelectorAll('[data-access92]'))b.onclick=async()=>{try{const owner=cloudUser?.uid;if(!await isHK())return;const target=await target63(owner);await openControl92({adapter:cloud,target,verify:async()=>cloudUser?.uid===owner&&await isHK()})}catch{alert('État d’accès indisponible.')}};for(const b of host.querySelectorAll('[data-hk64]'))b.onclick=()=>supervision(b.dataset.hk64);
 const bar=host.querySelector('.hk66bar');
 if(bar&&role71==='HK'&&['mirror55:home','mirror55:tasks33','mirror55:agenda'].includes(currentView)){
 const add=document.createElement('button');add.type='button';add.className='primary';add.textContent='＋';add.setAttribute('aria-label','Assigner une tâche');add.title='Assigner une tâche';add.onclick=()=>openAssign71();bar.append(add);
 }}
async function openAssign71(prefill=null){
 const owner=cloudUser?.uid,view=currentView.replace(/^mirror55:/,'');
 if(!mirrorMode55||owner!==mirrorOwner55||!await isSupervisor71()||role71!=='HK')return;
 const box=document.createElement('dialog');box.className='panel';box.setAttribute('aria-label','Nouvelle tâche');
 box.style.cssText='width:min(440px,calc(100% - 24px));max-height:85dvh;overflow:auto;padding:16px;border-radius:16px';
 box.innerHTML='<form><div class="a29top"><h2>Nouvelle tâche</h2><button type="button" data-close71 aria-label="Fermer">×</button></div><label>Type de tâche<select name="category">'+Object.entries(categories71).map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')+'</select></label><label>Titre<input name="title" required maxlength="150"></label><label>Consignes<textarea name="description" rows="4" maxlength="3000"></textarea></label><label>Échéance (facultative)<input name="deadline" type="date"></label><p role="status" data-status71></p><button type="submit" class="primary">Assigner la tâche</button></form>';
 const form=box.querySelector('form'),submit=form.querySelector('[type=submit]'),status=form.querySelector('[data-status71]');let busy=false,id=crypto.randomUUID();
 box.querySelector('[data-close71]').onclick=()=>{if(!busy)box.close()};box.oncancel=e=>{if(busy)e.preventDefault()};box.addEventListener('close',()=>box.remove(),{once:true});
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;submit.disabled=true;status.textContent='Enregistrement…';
 try{if(cloudUser?.uid!==owner||!await isSupervisor71()||role71!=='HK')throw Error('Attribution réservée à HK.');
 const raw=Object.fromEntries(new FormData(form)),data=validateAssignment71({...raw,requestedBy:role71==='HK'?'Karim':'Parents'}),target=await target63(owner);
 await cloud.assignTask71(target,id,data);
 status.textContent='Tâche assignée.';box.close();await openMirror63(view);
 }catch(err){status.textContent=err.code==='permission-denied'?'Permission Firebase manquante. La tâche n’a pas été confirmée.':(err.message||'Enregistrement non confirmé. Réessaie.');}
 finally{busy=false;submit.disabled=false}
 };
 if(prefill){form.elements.title.value=prefill.title||'';form.elements.description.value=prefill.description||'';form.elements.deadline.value=prefill.deadline||'';form.elements.category.value=prefill.category||'other';}
 document.body.append(box);box.showModal();form.querySelector('input[name=title]').focus();
}
const sharedPages62=new Set(['home','agenda','bilan','study','more','tasks33','digital33','formation','goals33','vacances','review33','stats49','backup','aiHistory34','courses','flash','releaseHistory39','revise','reviseFull','reviseExpress','reviseTools','setup','tests','errors','history','aps1Menu','aps3Menu','levels','coverageAudit']);
function sharedPage62(view){const v=String(view).replace(/^mirror55:/,'');return sharedPages62.has(v)?v:'home'}
function action55(k,label,icon,color,sub,extra=''){
 return '<button class="v33row" data-h55="'+k+'">'+v33Icon(icon,color)+'<span class="v33label"><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span>'+extra+'<span class="v33chevron" aria-hidden="true">›</span></button>';
}

function homePriorityRows69(m,today){
 const due=(m.priorities||[]).filter(r=>(r.due&&r.due<=today||r.assigned71&&!r.due)&&![6].includes(r.group)&&!['done','na','unknown','waiting'].includes(r.status));
 return due.sort((a,b)=>String(a.due).localeCompare(String(b.due))||String(a.title).localeCompare(String(b.title))).map(r=>({...r,delta:r.due?gap51(r.due,today):null}));
}
const fmt76=(day,o)=>new Date(day+'T12:00:00').toLocaleDateString('fr-CH',o);
function slot76(d){return d.allDay||!d.time?'Journée':d.time+(d.endTime?'<br>'+esc(d.endTime):'')}
function mark76(d){const t=tone76(d.status);return '<i class="mark76 '+t+'" aria-label="'+esc(d.status||'Prévu')+'">'+(t==='ok'?'✓':t==='part'?'½':t==='no'?'✕':'')+'</i>'}
function day76Markup(m,mirror){
 const today=a29ISO(new Date()),fill=toFill76(m.events,today),rows=dayRows76(m.events,today,a29Occurs),fresh=freshTasks83(m.events);
 const pending=m.events.filter(x=>x.data.pending48&&!['Terminé','Annulé'].includes(x.data.status)).length,late=m.late.length;
 let html='<section class="v33list focus51 day76" aria-label="Ma journée"><div class="head51"><strong>Ma journée</strong></div>';
 // V83 : 1) nouvelles tâches demandées, pas encore traitées (même sans date).
 html+=fresh.slice(0,3).map(r=>'<button type="button" class="row76 new83" data-h55="event76" data-id="'+esc(r.id)+'"><span class="time76">À traiter</span><i class="bar76"></i><span class="txt76"><strong>'+esc(r.title)+'</strong><small>'+esc((r.by?'Nouvelle tâche de '+r.by:'Nouvelle tâche')+(r.due?', à faire avant le '+fmt76(r.due,{day:'numeric',month:'short'}):', sans échéance')+'. '+(mirror?'Youssef ne l’a pas encore traitée.':'Touche pour la traiter.'))+'</small></span></button>').join('')+(fresh.length>3?'<button type="button" class="v33link" data-h55="tasks33">+ '+(fresh.length-3)+' nouvelle(s) tâche(s) ›</button>':'');
 // 2) aujourd'hui.
 html+=rows.length?rows.slice(0,5).map(x=>{const d=x.data;return '<button type="button" class="row76" data-h55="event76" data-id="'+esc(x.id)+'" data-day="'+today+'"><span class="time76">'+slot76(d)+'</span><i class="bar76" style="background:'+esc(a29Color(d.kind))+'"></i><span class="txt76"><strong>'+esc(cleanTitle83(d.title))+'</strong><small>'+esc(d.request47?'Tâche de '+d.request47:d.kind||'')+(d.status&&d.status!=='Prévu'?' · '+esc(d.status):'')+'</small></span>'+mark76(d)+'</button>'}).join('')+(rows.length>5?'<button type="button" class="v33link" data-h55="agenda">+ '+(rows.length-5)+' dans l’agenda ›</button>':''):'<p class="priority69empty">'+(fresh.length?'Rien d’autre de prévu aujourd’hui dans '+(mirror?'son':'ton')+' agenda.':'Rien de prévu aujourd’hui dans '+(mirror?'son':'ton')+' agenda.')+'</p>';
 // 3) créneaux passés à renseigner : une seule ligne, dépliable.
 if(fill.length){const x=fill[0],d=x.data;
  html+='<details class="fill83"><summary class="row51"><span>'+(mirror?'Créneaux sans réponse':'Fait ou pas fait ?')+'</span><b class="tag51 soon">'+fill.length+' à renseigner ›</b></summary>'+
  '<div class="ask76" data-ask76="'+esc(x.id)+'"><strong>'+esc(fmt76(d.date,{weekday:'short',day:'numeric',month:'short'}))+' · '+esc(d.time)+(d.endTime?'–'+esc(d.endTime):'')+'</strong><span>'+esc(cleanTitle83(d.title))+'</span>'+
  (mirror?'<small>Youssef n’a pas encore dit s’il a fait ce créneau.'+(fill.length>1?' '+(fill.length-1)+' autre'+(fill.length>2?'s':'')+' en attente.':'')+'</small>':(typeof a30Dup83==='function'&&a30Dup83(x)?'<button type="button" class="dup83btn" data-h55="event76" data-id="'+esc(x.id)+'" data-day="'+esc(d.date)+'">⚠️ Doublon de l’examen officiel ? Ouvre-le pour le supprimer ›</button>':'')+'<small>As-tu fait ce qui était prévu dans ce créneau ?</small><div class="pick76"><button type="button" data-a76="ok">Oui, fait</button><button type="button" data-a76="part">En partie</button><button type="button" data-a76="no">Non</button></div><input data-t76 maxlength="1000" aria-label="Ce que j’ai fait" placeholder="En une phrase : ce que j’ai fait"><p role="status" data-s76></p>')+'</div></details>';}
 html+='<button type="button" class="row51" data-h55="tasks33"><span>'+(mirror?'Tâches de Youssef':'Mes tâches')+'</span><b class="tag51 '+(late?'late':'')+'">'+(late||pending?[late?late+' en retard':'',pending?pending+' sans date':''].filter(Boolean).join(' · '):'Tout est à jour')+' ›</b></button></section>';
 return html;
}
function bindDay76(host,m,mirror){
 const box=host.querySelector('[data-ask76]');if(!box||mirror)return;
 const status=box.querySelector('[data-s76]'),input=box.querySelector('[data-t76]');
 for(const b of box.querySelectorAll('[data-a76]'))b.onclick=()=>{
  const x=a29Rows().find(r=>r.id===box.dataset.ask76);if(!x){status.textContent='Créneau introuvable. Ouvre l’agenda.';return}
  let data;try{data=answer76(x.data,b.dataset.a76,input.value)}catch(e){status.textContent=e.message;input.focus();return}
  if(v28Write('events',data,x.id))go('home');
 };
}
function homeMarkup55(m,quote,who,mirror){
 const ai=m.ai70,today=a29ISO(new Date()),days=ai.last?Math.max(0,gap51(today,a29ISO(new Date(ai.last)))):null,label=ai.done===8?'Parcours terminé':days===null?'À commencer':days===0?'Actif aujourd’hui':'Dernière activité il y a '+days+' j',counts=[['current','calendar','green','Aujourd’hui'],['late','target','orange','En retard'],['missing','book','blue','Manquants']];
 const rows=homePriorityRows69(m,today);
 const cards=[['target','green','Objectifs','goals33'],['formation','purple','Formation','formation'],['review','orange','Mon bilan','review33']];
 const priority=day76Markup(m,mirror);
 return '<div class="home66"><div class="v33greeting"><h2>Salam '+esc(who)+' !</h2><small>'+esc(new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}))+'</small></div>'+(quote?'<div class="home66quote">'+quote+'<button type="button" data-h55="quote" aria-label="Lire le rappel du jour">ⓘ</button></div>':'')+'<section class="v33list v43ia"><button class="v33row" data-h55="ai">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+ai.done+'/'+ai.total+' modules validés par QCM · '+esc(label)+(ai.legacyStarted?' · '+ai.legacyDone+' acquis antérieurs':'')+'</small><span class="v43bar"><i style="width:'+Math.round(100*ai.done/ai.total)+'%"></i></span></span><span class="v33chevron">›</span></button></section><div class="v43counts">'+counts.map(([k,i,c,l])=>'<button data-h55="'+k+'">'+v33Icon(i,c)+'<strong>'+m[k].length+'</strong><small>'+l+'</small></button>').join('')+'</div>'+priority+'<div class="home66shortcuts">'+cards.map(([i,c,t,v])=>'<button class="v33tile" data-h55="'+v+'">'+v33Icon(i,c)+'<strong>'+esc(t)+'</strong></button>').join('')+'</div></div><dialog id="v43dialog" aria-label="Résumé"></dialog>';
}
function homeTasks69(host,m,k,mirror){
 const d=host.querySelector('#v43dialog'),items=m[k]||[];if(!d)return;
 d.innerHTML='<div class="v43dialoghead"><strong>'+(k==='current'?'Aujourd’hui':'En retard')+'</strong><button type="button" aria-label="Fermer" data-close69>×</button></div>'+(items.length?items.map((x,i)=>'<button type="button" class="v33row" data-item69="'+i+'"><span class="v33label"><strong>'+esc(x.title)+'</strong><small>'+esc(x.sub||x.due||x.date||'')+'</small></span>'+v33Chevron()+'</button>').join(''):'<p>Aucun élément.</p>');
 d.querySelector('[data-close69]').onclick=()=>d.close();
 for(const b of d.querySelectorAll('[data-item69]'))b.onclick=()=>{const x=items[Number(b.dataset.item69)];d.close();if(!x)return;if(x.type==='event'){if(mirror)return mirrorDirectTask65({kind:'events',id:x.id});if(x.due)return open47(x.id);return v43Event(x.id,x.date)}if(x.type==='task'){if(mirror)return mirrorDirectTask65({kind:'coaching',id:x.i+'-'+x.j});return v43OpenCategory(x.i,x.j)}};
 if(!d.open)d.showModal();
}
function bindHome55(host,m,mirror){
 const priorities=homePriorityRows69(m,a29ISO(new Date()));bindDay76(host,m,mirror);
 for(const b of host.querySelectorAll('[data-h55]'))b.onclick=()=>{
  const k=b.dataset.h55;
  if(k==='current'||k==='late')return homeTasks69(host,m,k,mirror);
  if(k==='event76'){const x=m.events.find(x=>x.id===b.dataset.id);if(!x)return;return mirror?mirrorDirectTask65({kind:'events',id:x.id}):x.data.assigned71?assignedDetail71(x):v43Event(x.id,b.dataset.day||x.data.date)}
  if(k==='quote'){const q=host.querySelector('.v33quote'),d=host.querySelector('#v43dialog');if(q&&d){d.innerHTML='<div class="a29top"><strong>Rappel du jour</strong><button type="button" aria-label="Fermer">×</button></div>'+q.outerHTML;d.querySelector('button').onclick=()=>d.close();d.showModal()}return}
  if(mirror&&k==='priority'){const r=priorities[Number(b.dataset.i)];if(r?.i!==undefined)return mirrorDirectTask65({kind:'coaching',id:r.i+'-'+r.j});const x=m.events.find(x=>x.id===r?.id);if(x)return mirrorDirectTask65({kind:'events',id:x.id});return mirrorPage55('tasks33')}
  if(mirror){if(k==='priority'||k==='ai'||['current','late','missing'].includes(k))return mirrorPage55(k==='ai'?'digital33':k==='priority'?'tasks33':k);
   return mirrorPage55(k==='next'?'agenda':k)}
  if(k==='ai')return go('digital33');
  if(['current','late','missing'].includes(k))return v43Popup(k);
  if(k==='next')return v43Next();
  if(k==='priority'){const r=priorities[Number(b.dataset.i)];if(r?.i!==undefined)return v43OpenCategory(r.i,r.j);const x=m.events.find(x=>x.id===r?.id);if(x)return open47(x.id);return go('tasks33')}
  return go(k);
 };
}
function renderStudent64(host){
 const quote=host.querySelector('.v33quote')?.outerHTML||'';
 const m=mirror53(S);
 host.classList.add('v43home','v64stack');host.innerHTML=homeMarkup55(m,quote,'Youssef',false);bindHome55(host,m,false);
}
async function enhanceHKHome53(host,run){
 if(!host)return;
 if(!await isSupervisor71()){stopMirrorWatch74();mirrorMode55=false;remote55=null;mirrorOwner55='';document.getElementById('hkPopup64')?.close?.();return}
 if(run!==homeGeneration53||!host.isConnected||currentView!=='home')return;
 mirrorQuote63=host.querySelector('.v33quote')?.outerHTML||mirrorQuote63;await openMirror63('home');
}
async function openMirror63(view='home'){
 const owner=cloudUser?.uid,request=++mirrorRequest63;
 if(!await isSupervisor71()||cloudUser?.uid!==owner||request!==mirrorRequest63)return;
 const app=document.getElementById('app');if(!app)return;
 stopMirrorWatch74();mirrorOwner55=owner;mirrorMode55=true;remote55=null;currentView='mirror55:'+view;navUpdate(sharedPage62(view));
 app.innerHTML='<div class="v33wrap v33dashboard v53mirror v64stack">'+hkToolbar64()+'<p role="status" id="mirror63status">Chargement de la progression de Youssef…</p><button type="button" id="retry63" hidden>Réessayer</button></div>';bindHK64(app);
 const status=app.querySelector('#mirror63status'),retry=app.querySelector('#retry63');
 retry.onclick=()=>openMirror63(view);
 const current=()=>request===mirrorRequest63&&mirrorMode55&&cloudUser?.uid===owner&&status.isConnected;
 try{
   const target=await target63(owner),r=await cloud.loadSupervision(target);
   if(!current()||!await isSupervisor71()||!current())return;
   if(!r.progress){status.textContent='Aucune progression de Youssef disponible sur Firebase.';retry.hidden=false;return}
   remote55=r.progress;mirrorNotices79=r.notices72||[];mirrorPage55(view,false);startMirrorWatch74(owner,target,r.version);checkPopup64(owner,request,target);
 }catch{if(current()){status.textContent='Impossible de charger le profil Youssef. Vérifie la connexion ou les autorisations Firebase.';retry.hidden=false}}
}
let popupSig64='',popupOwner64='';
async function checkPopup64(owner,request,target){
 if(session?.preview||!remote55||!mirrorMode55||cloudUser?.uid!==owner||request!==mirrorRequest63)return;
 let overrides;
 try{overrides=await cloud.loadOverrides52(target)}catch{return} // Do not misrepresent restrictions if overrides cannot be read.
 if(session?.preview||!remote55||!mirrorMode55||cloudUser?.uid!==owner||request!==mirrorRequest63||!await isHK())return;
 const policy=restriction52(supervisionSnapshot(remote55,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]),overrides);
 const model=popupModel64(policy);
 if(popupOwner64!==owner){popupOwner64=owner;popupSig64=''}
 if(!model){popupSig64='';document.getElementById('hkPopup64')?.close?.();return}
 if(popupSig64===model.signature)return;
 if(document.querySelector('dialog[open]'))return;
 let box=document.getElementById('hkPopup64');if(!box){box=document.createElement('dialog');box.id='hkPopup64';document.body.append(box)}
 box.replaceChildren();
 popupHeader65(box,model,true);
 for(const row of model.rows)box.append(popupTask65(row,()=>{box.close();mirrorDirectTask65(row)}));
 if(!box.open){box.showModal();popupSig64=model.signature}
}

function mirrorDirectTask65(row){
 if(!mirrorMode55||!remote55||cloudUser?.uid!==mirrorOwner55)return;
 const m=mirror53(remote55);
 if(row.kind==='events'){
  const item=m.events.find(x=>x.id===row.id);if(!item)return;
  mirrorDate57=a29Parse(item.data.date||a29ISO(new Date()));mirrorPage55('agenda',false);
  const body=document.getElementById('mirror55page');if(body)mirrorEvent57(body,item,item.data.date);return;
 }
 const [i,j]=row.id.split('-').map(Number),task=m.groups[i]?.tasks.find(t=>t.j===j);if(!task)return;
 const box=document.createElement('dialog');box.className='panel';box.setAttribute('aria-label','Tâche en lecture seule');
 box.innerHTML='<div class="a29top"><strong>Lecture seule</strong><button type="button" aria-label="Fermer">×</button></div>'+taskDetail61(task);
 box.querySelector('details').open=true;box.querySelector('button').onclick=()=>box.close();
 box.addEventListener('close',()=>box.remove(),{once:true});document.body.append(box);box.showModal();
}
window.apsCalendar65=n=>{if(!mirrorMode55||currentView!=='mirror55:agenda'||!remote55)return;mirrorDate57=mirrorAgendaMode57==='month'?a29MonthStart81(mirrorDate57,n):a29Add(mirrorDate57,n*7);const body=document.getElementById('mirror55page');if(body)mirrorAgenda57(body,mirror53(remote55))};
window.apsSupervision66=()=>supervision('journal',true);
window.apsReplay65=(view,param)=>{if(view==='aps1Detail'&&aps1Label(param))aps1Scope=param;if(view==='aps3Detail'&&typeof param==='string'&&aps3Label(param))aps3Scope=param;if(view==='tasks33'&&param)taskUI65=JSON.parse(param);else if(view==='tasks33')taskUI65={tab:'categories',category:'',filter:'all'};mirrorPage55(view,false)};
function mirrorTasks65(host,m){
 const today=a29ISO(new Date());
 const coach=m.priorities.filter(t=>t.i!==undefined).map(t=>({...t,event:false,category:'c'+t.i,html:()=>taskDetail61(t)}));
 const events=m.events.filter(x=>isTask47(x.data)&&x.data.status!=='Annulé').map(x=>{
 const d=x.data,due=d.request47?due48(d):d.endDate||d.date||'',status=d.status==='Terminé'?'done':'todo',group=status==='done'?6:due&&due<today?0:due===today?1:due?4:5;
 return {title:d.title,event:true,due,status,group,family:d.request47||'',html:()=>'<div class="v32task"><button type="button" class="v33row" data-event65="'+esc(x.id)+'"><span class="v33label"><strong>'+esc(d.title)+'</strong><small>'+esc(due?date55(due):'Sans échéance')+' · '+esc(categories71[d.taskCategory71]||status53[status])+'</small></span>'+v33Chevron()+'</button></div>'}
 });
 host.innerHTML='<h2>Agenda</h2>'+seg76('tasks33')+'<div id="mirrorTasks65"></div>';const root=host.querySelector('#mirrorTasks65');
 taskDashboard65(root,[...coach,...events],true);
 // Old requests created on the supervisor's personal account are offered for explicit recovery, never copied automatically.
 const known=new Set(m.events.map(x=>String(x.data.title||'').trim().toLocaleLowerCase('fr')));
 const legacy=studentView58.latestRows(S?.v28Records?.events).filter(x=>isTask47(x.data)&&['Karim','Parents'].includes(x.data.request47)&&!['Terminé','Annulé'].includes(x.data.status)&&!known.has(String(x.data.title||'').trim().toLocaleLowerCase('fr')));
 if(legacy.length&&role71==='HK'){const old=document.createElement('details');old.className='panel';old.innerHTML='<summary>Anciennes tâches à vérifier · '+legacy.length+'</summary><p><small>Créées sur ton compte, mais non retrouvées dans le profil suivi. Vérifie avant de les attribuer.</small></p>';for(const x of legacy){const b=document.createElement('button');b.type='button';b.className='v33row';b.textContent=x.data.title+' · Récupérer ›';b.onclick=()=>openAssign71({title:x.data.title,description:x.data.description,deadline:due48(x.data),category:x.data.taskCategory71||'other'});old.append(b)}host.insertBefore(old,root)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-event65]');if(b)mirrorDirectTask65({kind:'events',id:b.dataset.event65})});
}
let mirrorDate57=new Date(),mirrorAgendaMode57='week',mirrorFilter57='all';
function mirrorAgenda57(container,m){
 container.innerHTML=agendaMarkup57(m.events,mirrorDate57,mirrorAgendaMode57,mirrorFilter57,true);
 // V79 : pas de bouton inactif dans le miroir (ajout, import, export) ; la mention « Lecture seule » reste.
 container.querySelector('[aria-label="Ajouter un événement"]')?.remove();for(const b of container.querySelectorAll('.a29top > button[disabled]')){const row=b.parentElement;b.remove();if(row&&!row.children.length)row.remove()}
 for(const b of container.querySelectorAll('[data-agenda-action57]'))b.onclick=()=>{
  const a=b.dataset.agendaAction57;
  if(a==='a29Shift(-1)'||a==='a29Shift(1)'){const n=a==='a29Shift(-1)'?-1:1;mirrorDate57=mirrorAgendaMode57==='month'?a29MonthStart81(mirrorDate57,n):a29Add(mirrorDate57,n*7);return mirrorAgenda57(container,m)}
  const mode=a.match(/^a29SetMode\('(week|month)'\)$/);if(mode){mirrorAgendaMode57=mode[1];return mirrorAgenda57(container,m)}
  const choose=a.match(/^a29Choose\('(\d{4}-\d{2}-\d{2})'(,false)?\)$/);if(choose){mirrorDate57=a29Parse(choose[1]);if(choose[2])mirrorFilter57='all';return mirrorAgenda57(container,m)}
  const filter=a.match(/^a41SetFilter\('(all|exams|revision|work)'\)$/);if(filter){mirrorFilter57=filter[1];return mirrorAgenda57(container,m)}
  if(a==='a30Show(this.dataset.id,this.dataset.day)'||a==='open47(this.dataset.id)'){const x=m.events.find(r=>r.id===b.dataset.id);if(x)mirrorEvent57(container,x,b.dataset.day||x.data.date);return}
  if(a==='a40OpenPlan()'){const d=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');body.innerHTML='<div class="a29top"><h3>Mon planning de réussite</h3><button type="button" data-close57>×</button></div>'+a41PlanList(m.events.filter(x=>x.data.planSource&&x.data.status!=='Annulé'));body.querySelector('[data-close57]').onclick=()=>d.close();d.showModal()}
 };
}
function mirrorEvent57(container,x,day){
 const d=x.data,dialog=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');
 const item=(l,v)=>v?'<div class="a30item"><small>'+esc(l)+'</small><div>'+esc(v)+'</div></div>':'';
 body.innerHTML='<div class="a29top"><small>Détails de l’événement · Lecture seule</small><button type="button" data-close57 aria-label="Fermer">×</button></div><div class="a30heading" style="border-left:5px solid '+a29Color(d.kind)+'"><h2>'+esc(d.title)+'</h2><small>'+esc(categories71[d.taskCategory71]||d.kind)+'</small></div>'+item('Demandé par',d.request47)+item('Date limite',date55(d.deadline48))+item('Commentaire',d.comment47)+item('Date',date55(day))+item('Horaire',d.allDay?'Journée entière':(d.time||'Heure non précisée')+(d.endTime?' – '+d.endTime:''))+item('Date de fin',date55(d.endDate))+item('Lieu',d.location)+item('Statut',d.status||'Prévu')+item('Rappel',d.reminder?d.reminder+' min avant':'')+item('Supports',a41Support(d))+item('Description',d.description)+'<div class="a30actions"><button type="button" data-close57>Fermer</button></div>';
 for(const b of body.querySelectorAll('[data-close57]'))b.onclick=()=>dialog.close();dialog.showModal();dialog.scrollTop=0;
}
function notices57(){
 if(!mirrorMode55||!remote55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return [];
 const m=mirror53(remote55),today=a29ISO(new Date());return pedagogicalNotices57(m,remote55,today,examStatus54(m.events,m.grades,today));
}
function badge57(){
 const b=document.getElementById('bell57');if(!b||!mirrorMode55||!remote55)return;
 const n=mirrorNoticeRows79().filter(x=>!x.read).length;b.querySelector('b').textContent=n||'';b.setAttribute('aria-label','Notifications de Youssef · '+n+' non lues');b.onclick=showNotices57;
}
function showNotices57(){
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return;
 badge57();window.apsNotices72?.openMirror(mirrorNoticeRows79(),notices57().filter(x=>x.priority),x=>{const day=x.day||x.date;if(x.view==='agenda'&&day){mirrorDate57=a29Parse(day);mirrorAgendaMode57='week'}if(noticeViews79.has(x.view))mirrorPage55(x.view)});
}
let flashFilter59='all',flashIndex59=0,flashFlip59=false;
function mirrorQuestions59(body,progress){
 const all=studentView58.latestRows(progress.v28Records?.aiQuestions).filter(x=>typeof x.data.question==='string').sort((a,b)=>String(b.data.lastAt||b.at).localeCompare(String(a.data.lastAt||a.at))),themes=[...new Set(all.map(x=>String(x.data.theme||'Autre')))].sort();
 body.innerHTML='<h2>Historique des questions IA</h2><section class="v34summary"><div><strong>'+all.length+'</strong><small>Questions uniques</small></div><div><strong>'+themes.length+'</strong><small>Thèmes explorés</small></div></section><section class="v33list v34filters"><label>Rechercher<input id="question59search" placeholder="Rechercher une question…"></label><label>Thème<select id="question59theme"><option value="">Tous les thèmes</option>'+themes.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></label></section><section class="v33list" id="questions59list"></section><small>Questions enregistrées depuis APS Study uniquement. Les conversations ChatGPT et les paramètres personnels ne sont pas accessibles.</small>';
 const search=body.querySelector('#question59search'),theme=body.querySelector('#question59theme'),list=body.querySelector('#questions59list');
 const render=()=>{const q=search.value.trim().toLocaleLowerCase('fr'),t=theme.value;list.innerHTML=all.filter(x=>(!t||String(x.data.theme||'Autre')===t)&&(!q||x.data.question.toLocaleLowerCase('fr').includes(q))).map(x=>'<article class="v34record"><small>'+esc(x.data.theme||'Autre')+' · '+esc(new Date(x.data.lastAt||x.at).toLocaleString('fr-CH'))+'</small><p>'+esc(x.data.question)+'</p></article>').join('')||'<p>Aucune question enregistrée.</p>'};
 search.oninput=render;theme.onchange=render;render();
}
function mirrorFlash59(body){body.innerHTML=flashMarkup59(flashFilter59,flashIndex59,flashFlip59);bindFlash59(body,flashFilter59,v=>{flashFilter59=v;flashIndex59=0;flashFlip59=false;mirrorFlash59(body)},()=>{flashFlip59=!flashFlip59;mirrorFlash59(body)},()=>{flashIndex59++;flashFlip59=false;mirrorFlash59(body)})}
function mirrorRelease59(body){body.innerHTML='<h2>Nouveautés et historique</h2><section class="v33list" id="release59"><p>Chargement…</p></section>';const list=body.querySelector('#release59');fetch(new URL('release-history.json',location.href),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{if(!list.isConnected)return;list.innerHTML=rows.slice().sort((a,b)=>b.release-a.release).map(r=>'<details><summary>V'+esc(String(r.release))+' · '+esc(r.origin||'')+' · '+esc(r.title)+'</summary><p>'+esc(date55(r.date))+'</p><ul>'+r.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>').join('')}).catch(()=>{if(list.isConnected)list.textContent='Historique indisponible.'})}
function mirrorRevisionMenu59(body,title,rows){
 body.innerHTML='<h2>'+esc(title)+'</h2><div class="panel menu-list">'+rows.map(([v,t,d])=>revisionBlock(v,t,d).replaceAll('onclick=','data-route59=')).join('')+'</div>';
 for(const b of body.querySelectorAll('[data-route59]'))b.onclick=()=>{const m=b.dataset.route59.match(/^go\('([A-Za-z0-9]+)'\)$/);if(m&&rows.some(r=>r[0]===m[1]))mirrorPage55(m[1])};
}
function mirrorHistory59(body,progress,errors=false){
 const rows=Array.isArray(progress.history)?progress.history:[],answers=Array.isArray(progress.answers)?progress.answers:[];
 if(errors){const bad=answers.filter(x=>x.ok===false).slice().reverse();body.innerHTML='<h2>Mes erreurs</h2><section class="v33list">'+(bad.map(x=>{const q=findQuestion(x);return '<details class="v32task"><summary>'+esc(q?.q||q?.question||'Question enregistrée')+'</summary><p>'+esc(D.topics[x.t]||'')+'</p><small>Réponse incorrecte enregistrée</small></details>'}).join('')||'<p>Aucune erreur enregistrée.</p>')+'</section>';return}
 body.innerHTML='<h2>Historique des QCM</h2><section class="v33list">'+(rows.slice().reverse().map(x=>'<div class="v33row"><span class="v33label"><strong>'+esc(x.title||'Session QCM')+'</strong><small>'+esc(date55(String(x.date||'').slice(0,10)))+'</small></span><strong>'+esc(String(x.score??'—')+'/'+String(x.total??'—'))+'</strong></div>').join('')||'<p>Aucune session enregistrée.</p>')+'</section>'
}
let mirrorScope63='';
function metric63(qs){const ids=new Set(qs.map(q=>q.id)),latest=new Map();for(const a of remote55.answers||[])if(ids.has(a.id))latest.set(a.id,a.ok);const correct=[...latest.values()].filter(Boolean).length;return (latest.size?Math.round(100*correct/latest.size)+' % de réussite':'Non évalué')+' · '+latest.size+'/'+ids.size+' vues'}
function mirrorCatalog63(body,n){(n===1?aps1Menu:aps3Menu)(body,metric63)}
function mirrorScopeDetail63(body,n){(n===1?aps1Detail:aps3Detail)(body,metric63,true)}
const qcmViews68=new Set(['aps1Detail','aps3Detail','setup','reviseExpress','reviseTools','tests','levels']);
window.apsQcmPreview68=()=>{
 const view=String(currentView).replace(/^mirror55:/,'');
 if(!mirrorMode55||!remote55||!cloudReady||!cloudAuthorized||cloudUser?.uid!==mirrorOwner55||!currentView.startsWith('mirror55:')||!qcmViews68.has(view))return null;
 return {owner:mirrorOwner55,returnView:view};
};
function leavePreview68(){
 if(!session?.preview)return true;
 if(session.active&&!confirm('Quitter cette série d’essai ?'))return false;
 pauseQcmTime();clearInterval(timer);session=null;document.body.classList.remove('quiz-mode');return true;
}
function previewNote68(body){body.insertAdjacentHTML('afterbegin','<p class="muted" role="status">Mode essai · Rien n’est enregistré.</p>')}
window.apsSeg76=v=>mirrorMode55?mirrorPage55(v):go(v);
// V79 — vue superviseur : Plus, Notifications et Mon bilan en lecture seule (HK et parents).
const noticeViews79=new Set(['home','agenda','tasks33','bilan','history','digital33','releaseHistory39']);
function mirrorResults79(body,m,tab,set,title=''){
 let html=resultsBody55(m.events,m.grades,remote55,tab,false);if(title)html=html.replace('<h2>Résultats</h2>','<h2>'+esc(title)+'</h2>');
 if(tab==='progress')html+='<div class="panel menu-list">'+[['levels','Progression des niveaux'],['reviseFull','Maîtrise par chapitre'],['history','Historique des QCM'],['errors','Ses erreurs']].map(([v,l])=>'<button type="button" data-r79="'+v+'">'+l+' ›</button>').join('')+'</div>';
 body.innerHTML=html;
 for(const b of body.querySelectorAll('[data-results55]'))b.onclick=()=>set(b.dataset.results55);
 for(const b of body.querySelectorAll('[data-r79]'))b.onclick=()=>mirrorPage55(b.dataset.r79);
}
function mirrorNoticeRows79(){
 let hist=[];try{hist=window.apsNotices72?.historical?.(remote55,[],V32_GROUPS)||[]}catch{}
 try{return globalThis.apsNoticePolicy73.merge(mirrorNotices79,hist)}catch{return []}
}
function mirrorMore79(body){
 const unread=mirrorNoticeRows79().filter(x=>!x.read).length,ver=(document.title.match(/V\d+/)||[''])[0];
 const row=(icon,color,label,page,val='',sub='')=>'<button type="button" class="v33row" data-m79="'+page+'">'+v33Icon(icon,color)+'<span class="v33label"><strong>'+label+'</strong>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+(val?'<span class="v76val">'+esc(val)+'</span>':'')+v33Chevron()+'</button>';
 body.innerHTML='<h2>Plus</h2><section class="panel v76me"><span class="v76av">Y</span><span class="v33label"><strong>Youssef</strong><small>Profil suivi · lecture seule</small></span></section>'
 +'<h3>Réglages</h3><section class="v33list">'+row('bell','red','Notifications','notify76',unread?unread+' non lue'+(unread>1?'s':''):'')+row('save','gray','Sauvegarde et récupération','backup')+'</section>'
 +'<h3>Outils</h3><section class="v33list">'+row('cards','orange','Flashcards','flash')+row('sparkles','purple','Historique des questions IA','aiHistory34')+row('calendar','green','Mon organisation','stats49','','Délais et temps de travail')+row('sun','orange','Vacances','vacances')+'</section>'
 +'<h3>À propos</h3><section class="v33list">'+row('info','blue','Nouveautés','releaseHistory39',ver)+'</section>';
 for(const b of body.querySelectorAll('[data-m79]'))b.onclick=()=>mirrorPage55(b.dataset.m79);
}
const prefRows79=[['tasks','Tâches à venir'],['morning','Récap du matin'],['exams','Examens et évaluations'],['assigned','Nouvelle tâche de HK'],['pending','Tâches à renseigner'],['versions','Nouvelle version'],['quiet','Heures de silence']];
const leads79={10:'10 min avant',15:'15 min avant',30:'30 min avant',60:'1 h avant',120:'2 h avant',1440:'La veille'};
function prefsMarkup79(p){
 return prefRows79.filter(([k])=>typeof p[k]==='boolean').map(([k,l])=>{const sub=k==='tasks'?leads79[p.lead]||'':k==='morning'?String(p.morningAt||''):k==='quiet'?(p.quiet&&p.quietFrom&&p.quietTo?'De '+p.quietFrom+' à '+p.quietTo:'Aucune · notifications 24 h sur 24'):'';
  return '<label class="v33row"><span class="v33label"><strong>'+l+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><input type="checkbox" role="switch" class="v76sw" disabled'+(p[k]?' checked':'')+' aria-label="'+esc(l)+' : '+(p[k]?'activé':'désactivé')+'"></label>'}).join('');
}
function mirrorNotify79(body){
 const rows=mirrorNoticeRows79(),unread=rows.filter(x=>!x.read).length,shown=noticeAll79?rows.slice(0,60):rows.slice(0,3),today=a29ISO(new Date()),yesterday=a29ISO(a29Add(new Date(),-1));
 const when=t=>{const d=new Date(t),day=a29ISO(d);return (day===today?'Aujourd’hui':day===yesterday?'Hier':d.toLocaleDateString('fr-CH',{day:'numeric',month:'short'}))+' '+d.toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'})};
 body.innerHTML='<h2>Notifications</h2><h3>Reçues par Youssef'+(unread?' · '+unread+' non lue'+(unread>1?'s':''):'')+'</h3><section class="v33list">'
 +(shown.map((x,i)=>'<button type="button" class="v33row" data-n79="'+i+'"><span class="v33label"><strong>'+(x.read?'':'<span style="color:#0a84ff" aria-label="non lue">● </span>')+esc(x.title)+'</strong><small>'+esc(when(x.t))+(x.body?' · '+esc(x.body):'')+'</small></span>'+(noticeViews79.has(x.view)?v33Chevron():'')+'</button>').join('')||'<p class="v33row">Aucune notification.</p>')
 +(rows.length>shown.length?'<button type="button" class="v33row" data-n79all><span class="v33label"><strong>Tout voir ('+rows.length+')</strong></span></button>':'')+'</section>'
 +'<h3>Ses réglages</h3><section class="v33list" id="prefs79"><p class="v33row">Chargement…</p></section><p class="v76foot">Lecture seule : seul Youssef peut changer ces réglages, depuis Plus › Notifications sur son appareil.</p>';
 for(const b of body.querySelectorAll('[data-n79]'))b.onclick=()=>{const x=shown[Number(b.dataset.n79)];if(!x||!noticeViews79.has(x.view))return;const day=x.day;if(x.view==='agenda'&&day){mirrorDate57=a29Parse(day);mirrorAgendaMode57='week'}mirrorPage55(x.view)};
 const all=body.querySelector('[data-n79all]');if(all)all.onclick=()=>{noticeAll79=true;mirrorNotify79(body)};
 const box=body.querySelector('#prefs79'),owner=mirrorOwner55;
 target63(owner).then(t=>cloud.loadSupervisionPrefs76?cloud.loadSupervisionPrefs76(t):Promise.reject(Error('indisponible'))).then(p=>{
  if(!box.isConnected||cloudUser?.uid!==owner)return;
  box.innerHTML=p?prefsMarkup79(p):'<p class="v33row">Youssef n’a pas encore ouvert ses réglages de notifications.</p>';
 }).catch(e=>{if(box.isConnected)box.innerHTML='<p class="v33row">'+(/permission|insufficient/i.test(String(e?.code||e?.message))?'Réglages pas encore visibles : la règle Firebase de lecture doit être publiée.':'Réglages indisponibles pour le moment.')+'</p>'});
}
let activeMirror90=null,activeMirrorRequest90=null;
async function mirrorTime90(){
 if(!mirrorMode55||currentView!=='mirror55:home'||!cloudReady||!cloudAuthorized||cloudUser?.uid!==mirrorOwner55||document.hidden)return;
 const el=activityCard90(document.getElementById('mirror55page'));if(!el)return;
 const owner=mirrorOwner55,request=mirrorRequest63;
 const valid=()=>mirrorMode55&&cloudReady&&cloudAuthorized&&cloudUser?.uid===owner&&mirrorOwner55===owner&&mirrorRequest63===request&&currentView==='mirror55:home';
 try{
  const target=await target63(owner);if(!valid())return;
  const key=owner+':'+target;if(activeMirror90?.key!==key)activeMirror90={key,rows:null,at:0,error:''};
  const cache=activeMirror90,draw=()=>{if(valid()&&activeMirror90===cache)renderActive90(activityCard90(document.getElementById('mirror55page')),cache.rows,cache.error||(!cache.rows?'Chargement…':''))};draw();
  if(Date.now()-cache.at<60000||activeMirrorRequest90===cache)return;
  activeMirrorRequest90=cache;
  try{const data=await cloud.loadAudit52(target);if(!valid()||activeMirror90!==cache)return;cache.rows=data.weekly||[];cache.at=Date.now();cache.error='';draw()}catch{if(valid()&&activeMirror90===cache){cache.at=Date.now();cache.error='Synchronisation indisponible';draw()}}finally{if(activeMirrorRequest90===cache)activeMirrorRequest90=null}
 }catch{if(valid())renderActive90(el,null,'Synchronisation indisponible')}
}
setInterval(()=>{void mirrorTime90()},30000);
function mirrorPage55(view,refresh=false){
 if(!leavePreview68())return;
 view={category33:'tasks33',chapters:'reviseFull'}[view]||view; // V79 : pages élève sans miroir propre → équivalent en lecture seule
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized){stopMirrorWatch74();mirrorMode55=false;remote55=null;return originalGo55('home')}
 if(!remote55)return openMirror63(view);
 const app=document.getElementById('app');if(!app)return;
 const title={agenda:'Agenda',bilan:'Résultats',tasks33:'Mes tâches',digital33:'Intelligence artificielle',formation:'Ma formation',goals33:'Mes objectifs',vacances:'Vacances',review33:'Mon bilan',current:'Aujourd’hui',late:'À rattraper',missing:'Manquants',study:'Étudier',more:'Plus',stats49:'Mon organisation',backup:'Compte et sauvegarde',aiHistory34:'Historique des questions',courses:'Cours et ressources',flash:'Flashcards',releaseHistory39:'À propos · Versions',notify76:'Notifications'}[view]||'Suivi';
 currentView='mirror55:'+view;v33Track(currentView,view==='aps1Detail'?aps1Scope:view==='aps3Detail'?aps3Scope:null);navUpdate(view==='tasks33'?'agenda':['home','agenda','bilan','study','more'].includes(view)?view:['stats49','backup','aiHistory34','courses','flash','releaseHistory39','vacances','notify76'].includes(view)?'more':['revise','reviseFull','reviseExpress','reviseTools','setup','tests','errors','history','aps1Menu','aps3Menu','aps1Detail','aps3Detail','levels','coverageAudit'].includes(view)?'study':'home');
 app.innerHTML='<div class="v33wrap v33dashboard v53mirror v64stack">'+'<div class="hk66bar"><small>Youssef · Supervision</small>'+hkToolbar64()+'<button type="button" id="mirrorRefresh63" aria-label="Actualiser">↻</button></div><div id="mirror55page" class="v64stack'+(view==='home'?' v43home':'')+'"></div></div>';bindHK64(app);app.querySelector('#mirrorRefresh63').onclick=()=>openMirror63(view);if(view==='home')scheduleAppUpdate();
 const body=app.querySelector('#mirror55page');
 if(refresh){const owner=mirrorOwner55;target63(owner).then(target=>cloud.loadSupervision(target)).then(async r=>{if(r.progress&&mirrorMode55&&cloudUser?.uid===owner&&currentView==='mirror55:'+view&&body.isConnected&&!body.querySelector('dialog[open]')&&!body.contains?.(document.activeElement)&&await isSupervisor71()){remote55=r.progress;if(r.notices72)mirrorNotices79=r.notices72;mirrorPage55(view,false)}}).catch(()=>{})}
 if(!remote55){body.textContent='Progression indisponible. Retour à l’accueil pour actualiser.';return}
 const m=mirror53(remote55);try{badge57()}catch{}
 if(view==='home'){body.innerHTML=homeMarkup55(m,mirrorQuote63,role71==='HK'?'Karim':(cloudUser?.displayName?.split(' ')[0]||'Parents'),true);bindHome55(body,m,true);void mirrorTime90();return}
 if(view==='agenda'){mirrorAgenda57(body,m);return}
 if(view==='courses'){body.innerHTML=coursesMarkup59();return}
 if(view==='flash'){mirrorFlash59(body);return}
 if(view==='aiHistory34'){mirrorQuestions59(body,remote55);return}
 if(view==='releaseHistory39'){mirrorRelease59(body);return}
 if(view==='history'||view==='errors'){mirrorHistory59(body,remote55,view==='errors');return}
 if(view==='revise'){mirrorRevisionMenu59(body,'Réviser',[['reviseFull','Révision complète','Modules et chapitres'],['reviseExpress','Révision express','Préparation ciblée'],['reviseTools','Outils complémentaires','Progression et ressources']]);return}
 if(view==='reviseFull'){mirrorRevisionMenu59(body,'Révision complète',[['aps1Menu','APS 1','4 chapitres · 7 PDF'],['aps3Menu','APS 3','12 chapitres · 23 PDF']]);return}
 if(view==='aps1Menu'||view==='aps3Menu'){mirrorCatalog63(body,view==='aps1Menu'?1:3);return}
 if(view==='aps1Detail'||view==='aps3Detail'){mirrorScopeDetail63(body,view==='aps1Detail'?1:3);return}
 if(view==='reviseExpress'){reviseExpress(body);previewNote68(body);return}
 if(view==='reviseTools'){reviseTools(body);previewNote68(body);return}
 if(view==='levels'){levels(body,remote55,true);previewNote68(body);return}
 if(view==='coverageAudit'){body.innerHTML='<h2>Audit de préparation à l’examen</h2><section class="panel">'+D.topics.map((name,t)=>'<p>'+esc(name)+' · '+[1,2,3].map(l=>'N'+l+' : '+D.qs.filter(q=>q.t===t&&q.levelV6===l).length).join(' · ')+'</p>').join('')+'</section>';return}
 if(view==='setup'){setup(body);previewNote68(body);return}
 if(view==='tests'){tests(body);previewNote68(body);return}
 if(view==='bilan'){mirrorResults79(body,m,mirrorTab55,t=>{mirrorTab55=t;mirrorPage55('bilan',false)});return}
 if(view==='review33'){mirrorResults79(body,m,reviewTab79,t=>{reviewTab79=t;mirrorPage55('review33',false)},'Mon bilan');return}
 if(view==='more'){mirrorMore79(body);return}
 if(view==='notify76'){mirrorNotify79(body);return}
 let content='';
 if(view==='tasks33'){mirrorTasks65(body,m);return}
 if(view==='digital33'){window.apsIA70.render(body,remote55,true);return}
 else if(['current','late','missing'].includes(view))content='<section class="v33list">'+items53(m[view])+'</section>';
 else if(view==='formation'){const f=m.formation;content='<section class="v33list">'+[['name','Formation'],['school','Établissement'],['location','Lieu'],['start','Début'],['end','Fin'],['schedule','Horaires'],['program','Programme'],['objectives','Objectifs'],['documents','Documents'],['evaluation','Évaluation']].map(([k,l])=>'<div class="v33row"><span class="v33label"><strong>'+l+'</strong><small>'+esc(f[k]||'À renseigner')+'</small></span></div>').join('')+'</section>'}
 else if(view==='goals33')content='<section class="v33list"><p>Objectif quotidien : '+esc(m.goal.goal||45)+' min de QCM</p>'+Object.entries(m.weeklyGoals).filter(([k,v])=>Number.isFinite(v)).map(([k,v])=>'<p>'+esc(k)+' · '+v+' min</p>').join('')+'</section>';
 else if(view==='vacances')content='<section class="v33list"><p>'+esc(m.vacation.start||'Dates à renseigner')+' — '+esc(m.vacation.end||'')+'</p></section>';
 else if(view==='study'){body.innerHTML=studyMarkup57([{id:'1',name:'APS 1'},{id:'3',name:'APS 3'},...m.modules]).replaceAll('onclick=','data-study57=');for(const b of body.querySelectorAll('[data-study57]'))b.onclick=()=>{const r=b.dataset.study57.match(/^go\('([A-Za-z0-9]+)'\)$/);if(r&&['revise','setup','tests','errors','reviseTools'].includes(r[1]))mirrorPage55(r[1])};return}
 else if(view==='backup')content='<section class="v33list"><div class="v33row"><span class="v33label"><strong>Progression synchronisée</strong><small>Lecture Firebase du profil Youssef</small></span></div><div class="v33row"><span class="v33label"><strong>Sessions QCM</strong><small>'+esc(String(remote55.history?.length||0))+' enregistrées</small></span></div><div class="v33row"><span class="v33label"><strong>Épreuves et notes</strong><small>'+esc(String(m.grades.length))+' note(s) enregistrée(s)</small></span></div></section><p><small>Le compte Google, les sauvegardes locales et les réglages de Youssef ne peuvent pas être modifiés depuis cet espace.</small></p>';
 else if(view==='stats49'){const total=m.groups.reduce((a,g)=>a+g.total,0),done=m.groups.reduce((a,g)=>a+g.done,0);content='<section class="v33grid"><div class="v33tile"><small>Tâches terminées</small><strong>'+done+'/'+total+'</strong></div><div class="v33tile"><small>À rattraper</small><strong>'+m.late.length+'</strong></div><div class="v33tile"><small>QCM enregistrés</small><strong>'+esc(String(remote55.history?.length||0))+'</strong></div></section><h3>Priorités</h3><section class="v33list">'+items53(priorities51(m.priorities,a29ISO(new Date())))+'</section>'}
 body.innerHTML='<h2>'+esc(title)+'</h2>'+(content||'<p>Cette rubrique ne dispose pas encore d’une consultation en lecture seule.</p>');

}
home=function(){if(mirrorMode55&&cloudUser?.uid===mirrorOwner55)return mirrorPage55('home');const result=originalHome(),host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){try{renderStudent64(host)}catch{}enhanceHKHome53(host,run).catch(()=>{})}return result};
go=function(view,...args){
 if(mirrorMode55&&cloudUser?.uid===mirrorOwner55)return mirrorPage55(view);
 if(mirrorMode55){if(session?.preview){pauseQcmTime();clearInterval(timer);session=null;}stopMirrorWatch74();mirrorMode55=false;remote55=null;++mirrorRequest63;document.getElementById('hkPopup64')?.close?.()}
 return originalGo55(view,...args);
};
if(currentView==='home'&&cloudReady){const host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){renderStudent64(host);enhanceHKHome53(host,run).catch(()=>{})}}

