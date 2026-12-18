// V53, supervision. Never copies remote progress into S or local progress.
// Identity check only controls navigation; Firestore rules are the authorization boundary.
import {supervisionSnapshot,restriction52,popupModel64} from './v52-policy.mjs?v=67';
import {readTarget,rememberTarget,forgetTarget} from './v53-supervision-storage.mjs?v=64';
import * as studentView58 from './v53-student-view.mjs?v=69';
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
const hexBytes63=s=>Uint8Array.from(s.match(/../g).map(x=>parseInt(x,16)));
async function target63(owner){
 if(cloudUser?.uid!==owner||!await isHK())throw Error('Accès HK requis');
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

function journal66(root,snapshot,model,progress,audit){
 const labels={open:'Ouverture de l’application',view:'Consultation',popup:'Rappel affiché',restriction:'Niveau de restriction',blocked:'Accès restreint',plan:'Créneau planifié',complete:'Tâche régularisée',task_update:'Tâche modifiée'};
 const views={home:'Accueil',tasks33:'Tâches',category33:'Catégorie de tâches',agenda:'Agenda',digital33:'Intelligence artificielle',aiHistory34:'Questions IA',study:'Étudier',revise:'Révision',bilan:'Résultats',qcm:'QCM',exam:'Examen',more:'Plus',formation:'Formation'};
 const records=[], add=(at,cat,title,detail='')=>{const time=typeof at==='number'?at:Date.parse(at);if(Number.isFinite(time))records.push({time,cat,title,detail})};
 const titles=new Map(snapshot.late.map(x=>[x.key,x.title]));
 for(const x of model.events)titles.set('events:'+x.id,x.data.title);
 for(const g of model.groups)for(const t of g.tasks)titles.set('coaching:'+t.i+'-'+t.j,t.title);
 for(const e of audit?.recent||[]){
  const name=titles.get(e.taskKey)||'';
  add(e.at,['plan','complete','task_update'].includes(e.type)?'tasks':['blocked','restriction','popup'].includes(e.type)?'alerts':'navigation',labels[e.type]||'Activité', [name,views[e.view]||'',e.type==='plan'&&Number.isFinite(Date.parse(e.detail))?new Date(e.detail).toLocaleString('fr-CH'):e.type==='restriction'?'Niveau '+e.detail:''].filter(Boolean).join(' · '));
 }
 for(const r of snapshot.history||[]){if(records.some(a=>a.cat==='tasks'&&a.detail.includes(r.title)&&Math.abs(a.time-Date.parse(r.at))<5000))continue;add(r.at,'tasks',r.title,status53[r.status]||r.status||'Modification')}
 for(const q of model.history||[])add(q.date,'study','QCM terminé : '+(q.title||'Session'),Number.isFinite(q.score)&&Number.isFinite(q.total)?q.score+'/'+q.total:'');
 for(const r of progress?.v28Records?.timing49||[]){const d=r.data||{},title=d.key?.startsWith('c:')?titles.get('coaching:'+d.key.slice(2)):d.key?.startsWith('e:')?titles.get('events:'+d.key.slice(2)):'';if(['start','pause'].includes(d.action))add(r.at,'study',d.action==='start'?'Chronomètre démarré':'Chronomètre mis en pause',title||'')}
 for(const r of model.coaching||[]){if(r.deleted)continue;const d=r.data||{};if(/^lesson35-\d+$/.test(r.id)&&d.practice)add(r.at,'study','Expérience IA enregistrée',V35_LESSONS[Number(r.id.split('-')[1])]?.[0]||'');}
 records.sort((a,b)=>b.time-a.time);
 const cats=[['all','Toutes'],['navigation','Navigation'],['tasks','Tâches'],['study','Étude / IA'],['alerts','Rappels']];
 root.innerHTML='<div class="journal66"><section class="panel journal66last"><small>Dernière activité enregistrée</small><strong>'+esc(records.length?new Date(records[0].time).toLocaleString('fr-CH',{dateStyle:'short',timeStyle:'short'}):'Aucune activité')+'</strong></section>'+(audit?'':'<p>Journal de navigation indisponible. Les activités synchronisées restent visibles.</p>')+'<div class="journal66filters"><label>Période<select id="journal66period"><option value="1">Aujourd’hui</option><option value="7" selected>7 jours</option><option value="30">30 jours</option><option value="all">Tout disponible</option></select></label><label>Activité<select id="journal66category">'+cats.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label></div><div id="journal66items"></div></div>';
 const list=root.querySelector('#journal66items'),period=root.querySelector('#journal66period'),cat=root.querySelector('#journal66category');
 function draw(){const now=new Date(),cut=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(period.value!=='all')cut.setDate(cut.getDate()-Number(period.value)+1);let last='',html='',count=0;
 for(const r of records){if((period.value!=='all'&&r.time<+cut)||(cat.value!=='all'&&r.cat!==cat.value))continue;const d=new Date(r.time),day=a29ISO(d);if(last!==day){last=day;html+='<h3>'+esc(day===a29ISO(now)?'Aujourd’hui':d.toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}))+'</h3>'}
 html+='<div class="journal66row"><time>'+esc(d.toLocaleTimeString('fr-CH',{hour:'2-digit',minute:'2-digit'}))+'</time><div><strong>'+esc(r.title)+'</strong>'+(r.detail?'<small>'+esc(r.detail)+'</small>':'')+'</div></div>';count++}
 list.innerHTML=html||'<p>Aucune activité enregistrée pour ces filtres.</p>'}
 period.onchange=cat.onchange=draw;draw();
}
async function supervision(section='journal',replay=false){
 if(!await isHK()||!leavePreview68())return;
 const owner=cloudUser.uid;
 currentView='supervision53';if(!replay)v33Track('supervision53');navUpdate('more');
 v33Shell('Journal d’activité','<div class="a29top"><strong>Youssef</strong><button type="button" class="primary" id="v53refresh">Actualiser</button></div><div id="v52report" role="status"></div>');
 const root=document.getElementById('v52report'),refresh=document.getElementById('v53refresh');

 let generation=0;
 refresh.onclick=()=>fetchReport();
 async function fetchReport(){
   const n=++generation;
   if(!await isHK()||cloudUser?.uid!==owner||!root.isConnected||n!==generation)return;
   root.textContent='Chargement…';
   try{
     const target=await target63(owner);
     const remote=await cloud.loadSupervision(target);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     if(!remote.progress){root.textContent='Aucune progression enregistrée.';return}
     const snapshot=supervisionSnapshot(remote.progress,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]);
     root.textContent='Chargement du journal…';
     const audited=await Promise.allSettled([cloud.loadAudit52(target),cloud.loadOverrides52(target)]);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     journal66(root,snapshot,mirror53(remote.progress),remote.progress,audited[0].status==='fulfilled'?audited[0].value:null);
     const panel=document.createElement('details');panel.className='panel';root.append(panel);
     const h=document.createElement('summary');h.textContent='Dérogations HK';panel.append(h);
     if(audited[1].status!=='fulfilled'){const note=document.createElement('p');note.textContent='Dérogations indisponibles : règles Firebase supplémentaires nécessaires.';panel.append(note);return}
     const overrides=audited[1].value,active=restriction52(snapshot,overrides);
     const p=document.createElement('p');p.textContent=active.critical.length+' tâche(s) critique(s) non couvertes. Une dérogation ne change jamais l’échéance et ne valide pas la tâche.';panel.append(p);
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
let mirrorRequest63=0,mirrorQuote63='',homeGeneration53=0,mirrorOwner55='',remote55=null,mirrorMode55=false,mirrorTab55='official';
function hkToolbar64(){return '<button type="button" class="hk66journal" data-hk64="journal">Journal HK ›</button>'}
function bindHK64(host){for(const b of host.querySelectorAll('[data-hk64]'))b.onclick=()=>supervision(b.dataset.hk64)}
const sharedPages62=new Set(['home','agenda','bilan','study','more','tasks33','digital33','formation','goals33','vacances','review33','stats49','backup','aiHistory34','courses','flash','releaseHistory39','revise','reviseFull','reviseExpress','reviseTools','setup','tests','errors','history','aps1Menu','aps3Menu','levels','coverageAudit']);
function sharedPage62(view){const v=String(view).replace(/^mirror55:/,'');return sharedPages62.has(v)?v:'home'}
function action55(k,label,icon,color,sub,extra=''){
 return '<button class="v33row" data-h55="'+k+'">'+v33Icon(icon,color)+'<span class="v33label"><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span>'+extra+'<span class="v33chevron" aria-hidden="true">›</span></button>';
}

function homePriorityRows69(m,today){
 const due=(m.priorities||[]).filter(r=>r.due&&r.due<=today&&![6].includes(r.group)&&!['done','na','unknown','waiting'].includes(r.status));
 return due.sort((a,b)=>String(a.due).localeCompare(String(b.due))||String(a.title).localeCompare(String(b.title))).map(r=>({...r,delta:gap51(r.due,today)}));
}
function carouselMarkup69(rows){
 const count=rows.length,controls=count>1?'<button type="button" data-carousel69="prev" aria-label="Tâche précédente">‹</button><small data-carousel69-counter>1/'+count+'</small><button type="button" data-carousel69="next" aria-label="Tâche suivante">›</button><button type="button" data-carousel69="pause" aria-label="Mettre le défilement en pause" aria-pressed="false">Ⅱ</button>':'';
 return '<section class="v33list focus51 priority69" data-no-swipe aria-label="Tâches à traiter"><div class="head51"><strong>À traiter</strong><div class="priority69controls">'+controls+'<button type="button" class="v33link" data-h55="tasks33">Toutes ›</button></div></div>'+(count?'<div class="priority69track" data-carousel69-track>'+rows.map((r,i)=>'<button type="button" class="row51" data-h55="priority" data-i="'+i+'"><span>'+esc(r.title)+'</span><b class="tag51 '+(r.delta<0?'late':'')+'">'+(r.delta<0?'En retard · '+(-r.delta)+' j':'Aujourd’hui')+'</b></button>').join('')+'</div>':'<p class="priority69empty">Aucune tâche en retard ou à faire aujourd’hui.</p>')+'</section>';
}
function bindCarousel69(host,count){
 if(count<2)return;
 const section=host.querySelector('.priority69'),track=section?.querySelector('[data-carousel69-track]'),counter=section?.querySelector('[data-carousel69-counter]'),prev=section?.querySelector('[data-carousel69="prev"]'),next=section?.querySelector('[data-carousel69="next"]'),toggle=section?.querySelector('[data-carousel69="pause"]');
 if(!track||!counter||!prev||!next||!toggle)return;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;let paused=reduced,index=0,until=0;
 const update=()=>{index=Math.min(count-1,Math.max(0,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));counter.textContent=(index+1)+'/'+count;};
 const pause=()=>{toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?'Reprendre le défilement':'Mettre le défilement en pause');toggle.setAttribute('aria-pressed',String(paused))};pause();
 const move=n=>{index=(n+count)%count;if(track.clientWidth>0)track.scrollTo({left:index*track.clientWidth,behavior:reduced?'auto':'smooth'});counter.textContent=(index+1)+'/'+count};
 const interact=()=>{until=Date.now()+12000};
 prev.onclick=()=>{interact();move(index-1)};next.onclick=()=>{interact();move(index+1)};toggle.onclick=()=>{paused=!paused;pause();interact()};
 track.addEventListener('scroll',update,{passive:true});track.addEventListener('pointerdown',interact,{passive:true});
 const timer=setInterval(()=>{if(!section.isConnected){clearInterval(timer);return}if(paused||Date.now()<until||document.hidden||document.querySelector('dialog[open]')||section.matches(':hover')||section.contains(document.activeElement))return;move(index+1)},7000);
}
function homeMarkup55(m,quote,who,mirror){
 const ai=m.ai70,today=a29ISO(new Date()),days=ai.last?Math.max(0,gap51(today,a29ISO(new Date(ai.last)))):null,label=ai.done===8?'Parcours terminé':days===null?'À commencer':days===0?'Actif aujourd’hui':'Dernière activité il y a '+days+' j',counts=[['current','calendar','green','Aujourd’hui'],['late','target','orange','En retard'],['missing','book','blue','Manquants']];
 const rows=homePriorityRows69(m,today);
 const cards=[['tasks','blue','Mes tâches','tasks33'],['target','green','Objectifs','goals33'],['formation','purple','Formation','formation'],['review','orange','Mon bilan','review33']];
 const priority=carouselMarkup69(rows);
 return '<div class="home66"><div class="v33greeting"><h2>Salam '+esc(who)+' !</h2><small>'+esc(new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long'}))+'</small></div>'+(quote?'<div class="home66quote">'+quote+'<button type="button" data-h55="quote" aria-label="Lire le rappel du jour">ⓘ</button></div>':'')+'<section class="v33list v43ia"><button class="v33row" data-h55="ai">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+ai.done+'/'+ai.total+' modules validés · '+esc(label)+'</small><span class="v43bar"><i style="width:'+Math.round(100*ai.done/ai.total)+'%"></i></span></span><span class="v33chevron">›</span></button></section><div class="v43counts">'+counts.map(([k,i,c,l])=>'<button data-h55="'+k+'">'+v33Icon(i,c)+'<strong>'+m[k].length+'</strong><small>'+l+'</small></button>').join('')+'</div>'+priority+'<div class="home66shortcuts">'+cards.map(([i,c,t,v])=>'<button class="v33tile" data-h55="'+v+'">'+v33Icon(i,c)+'<strong>'+esc(t)+'</strong></button>').join('')+'</div></div><dialog id="v43dialog" aria-label="Résumé"></dialog>';
}
function homeTasks69(host,m,k,mirror){
 const d=host.querySelector('#v43dialog'),items=m[k]||[];if(!d)return;
 d.innerHTML='<div class="v43dialoghead"><strong>'+(k==='current'?'Aujourd’hui':'En retard')+'</strong><button type="button" aria-label="Fermer" data-close69>×</button></div>'+(items.length?items.map((x,i)=>'<button type="button" class="v33row" data-item69="'+i+'"><span class="v33label"><strong>'+esc(x.title)+'</strong><small>'+esc(x.sub||x.due||x.date||'')+'</small></span>'+v33Chevron()+'</button>').join(''):'<p>Aucun élément.</p>');
 d.querySelector('[data-close69]').onclick=()=>d.close();
 for(const b of d.querySelectorAll('[data-item69]'))b.onclick=()=>{const x=items[Number(b.dataset.item69)];d.close();if(!x)return;if(x.type==='event'){if(mirror)return mirrorDirectTask65({kind:'events',id:x.id});if(x.due)return open47(x.id);return v43Event(x.id,x.date)}if(x.type==='task'){if(mirror)return mirrorDirectTask65({kind:'coaching',id:x.i+'-'+x.j});return v43OpenCategory(x.i,x.j)}};
 if(!d.open)d.showModal();
}
function bindHome55(host,m,mirror){
 const priorities=homePriorityRows69(m,a29ISO(new Date()));bindCarousel69(host,priorities.length);
 for(const b of host.querySelectorAll('[data-h55]'))b.onclick=()=>{
  const k=b.dataset.h55;
  if(k==='current'||k==='late')return homeTasks69(host,m,k,mirror);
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
 if(!await isHK()){mirrorMode55=false;remote55=null;mirrorOwner55='';document.getElementById('hkPopup64')?.close?.();return}
 if(run!==homeGeneration53||!host.isConnected||currentView!=='home')return;
 mirrorQuote63=host.querySelector('.v33quote')?.outerHTML||mirrorQuote63;await openMirror63('home');
}
async function openMirror63(view='home'){
 const owner=cloudUser?.uid,request=++mirrorRequest63;
 if(!await isHK()||cloudUser?.uid!==owner||request!==mirrorRequest63)return;
 const app=document.getElementById('app');if(!app)return;
 mirrorOwner55=owner;mirrorMode55=true;remote55=null;currentView='mirror55:'+view;navUpdate(sharedPage62(view));
 app.innerHTML='<div class="v33wrap v33dashboard v53mirror v64stack">'+hkToolbar64()+'<p role="status" id="mirror63status">Chargement de la progression de Youssef…</p><button type="button" id="retry63" hidden>Réessayer</button></div>';bindHK64(app);
 const status=app.querySelector('#mirror63status'),retry=app.querySelector('#retry63');
 retry.onclick=()=>openMirror63(view);
 const current=()=>request===mirrorRequest63&&mirrorMode55&&cloudUser?.uid===owner&&status.isConnected;
 try{
   const target=await target63(owner),r=await cloud.loadSupervision(target);
   if(!current()||!await isHK()||!current())return;
   if(!r.progress){status.textContent='Aucune progression de Youssef disponible sur Firebase.';retry.hidden=false;return}
   remote55=r.progress;mirrorPage55(view,false);checkPopup64(owner,request,target);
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
  mirrorDate57=a29Parse(item.data.date);mirrorPage55('agenda',false);
  const body=document.getElementById('mirror55page');if(body)mirrorEvent57(body,item,item.data.date);return;
 }
 const [i,j]=row.id.split('-').map(Number),task=m.groups[i]?.tasks.find(t=>t.j===j);if(!task)return;
 const box=document.createElement('dialog');box.className='panel';box.setAttribute('aria-label','Tâche en lecture seule');
 box.innerHTML='<div class="a29top"><strong>Lecture seule</strong><button type="button" aria-label="Fermer">×</button></div>'+taskDetail61(task);
 box.querySelector('details').open=true;box.querySelector('button').onclick=()=>box.close();
 box.addEventListener('close',()=>box.remove(),{once:true});document.body.append(box);box.showModal();
}
window.apsCalendar65=n=>{if(!mirrorMode55||currentView!=='mirror55:agenda'||!remote55)return;mirrorDate57=mirrorAgendaMode57==='month'?new Date(mirrorDate57.getFullYear(),mirrorDate57.getMonth()+n,1,12):a29Add(mirrorDate57,n*7);const body=document.getElementById('mirror55page');if(body)mirrorAgenda57(body,mirror53(remote55))};
window.apsSupervision66=()=>supervision('journal',true);
window.apsReplay65=(view,param)=>{if(view==='aps1Detail'&&aps1Label(param))aps1Scope=param;if(view==='aps3Detail'&&typeof param==='string'&&aps3Label(param))aps3Scope=param;if(view==='tasks33'&&param)taskUI65=JSON.parse(param);else if(view==='tasks33')taskUI65={tab:'categories',category:'',filter:'all'};mirrorPage55(view,false)};
function mirrorTasks65(host,m){
 const today=a29ISO(new Date());
 const coach=m.priorities.filter(t=>t.i!==undefined).map(t=>({...t,event:false,category:'c'+t.i,html:()=>taskDetail61(t)}));
 const events=m.events.filter(x=>isTask47(x.data)&&x.data.status!=='Annulé').map(x=>{
 const d=x.data,due=d.request47?due48(d):d.endDate||d.date||'',status=d.status==='Terminé'?'done':'todo',group=status==='done'?6:due&&due<today?0:due===today?1:due?4:5;
 return {title:d.title,event:true,due,status,group,family:d.request47||'',html:()=>'<div class="v32task"><button type="button" class="v33row" data-event65="'+esc(x.id)+'"><span class="v33label"><strong>'+esc(d.title)+'</strong><small>'+esc(due?date55(due):'Sans échéance')+' · '+esc(status53[status])+'</small></span>'+v33Chevron()+'</button></div>'}
 });
 host.innerHTML='<h2>Mes tâches</h2><div id="mirrorTasks65"></div>';const root=host.querySelector('#mirrorTasks65');
 taskDashboard65(root,[...coach,...events],true);
 root.addEventListener('click',e=>{const b=e.target.closest('[data-event65]');if(b)mirrorDirectTask65({kind:'events',id:b.dataset.event65})});
}
let mirrorDate57=new Date(),mirrorAgendaMode57='week',mirrorFilter57='all';
function mirrorAgenda57(container,m){
 container.innerHTML=agendaMarkup57(m.events,mirrorDate57,mirrorAgendaMode57,mirrorFilter57,true);
 for(const b of container.querySelectorAll('[data-agenda-action57]'))b.onclick=()=>{
  const a=b.dataset.agendaAction57;
  if(a==='a29Shift(-1)'||a==='a29Shift(1)'){const n=a==='a29Shift(-1)'?-1:1;mirrorDate57=mirrorAgendaMode57==='month'?new Date(mirrorDate57.getFullYear(),mirrorDate57.getMonth()+n,1,12):a29Add(mirrorDate57,n*7);return mirrorAgenda57(container,m)}
  const mode=a.match(/^a29SetMode\('(week|month)'\)$/);if(mode){mirrorAgendaMode57=mode[1];return mirrorAgenda57(container,m)}
  const choose=a.match(/^a29Choose\('(\d{4}-\d{2}-\d{2})'(,false)?\)$/);if(choose){mirrorDate57=a29Parse(choose[1]);mirrorAgendaMode57='week';if(choose[2])mirrorFilter57='all';return mirrorAgenda57(container,m)}
  const filter=a.match(/^a41SetFilter\('(all|exams|revision|work)'\)$/);if(filter){mirrorFilter57=filter[1];return mirrorAgenda57(container,m)}
  if(a==='a30Show(this.dataset.id,this.dataset.day)'||a==='open47(this.dataset.id)'){const x=m.events.find(r=>r.id===b.dataset.id);if(x)mirrorEvent57(container,x,b.dataset.day||x.data.date);return}
  if(a==='a40OpenPlan()'){const d=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');body.innerHTML='<div class="a29top"><h3>Mon planning de réussite</h3><button type="button" data-close57>×</button></div>'+a41PlanList(m.events.filter(x=>x.data.planSource&&x.data.status!=='Annulé'));body.querySelector('[data-close57]').onclick=()=>d.close();d.showModal()}
 };
}
function mirrorEvent57(container,x,day){
 const d=x.data,dialog=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');
 const item=(l,v)=>v?'<div class="a30item"><small>'+esc(l)+'</small><div>'+esc(v)+'</div></div>':'';
 body.innerHTML='<div class="a29top"><small>Détails de l’événement · Lecture seule</small><button type="button" data-close57 aria-label="Fermer">×</button></div><div class="a30heading" style="border-left:5px solid '+a29Color(d.kind)+'"><h2>'+esc(d.title)+'</h2><small>'+esc(d.kind)+'</small></div>'+item('Demandé par',d.request47)+item('Date limite',date55(d.deadline48))+item('Commentaire',d.comment47)+item('Date',date55(day))+item('Horaire',d.allDay?'Journée entière':(d.time||'Heure non précisée')+(d.endTime?' – '+d.endTime:''))+item('Date de fin',date55(d.endDate))+item('Lieu',d.location)+item('Statut',d.status||'Prévu')+item('Rappel',d.reminder?d.reminder+' min avant':'')+item('Supports',a41Support(d))+item('Description',d.description)+'<div class="a30actions"><button type="button" data-close57>Fermer</button></div>';
 for(const b of body.querySelectorAll('[data-close57]'))b.onclick=()=>dialog.close();dialog.showModal();dialog.scrollTop=0;
}
function notices57(){
 if(!mirrorMode55||!remote55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return [];
 const m=mirror53(remote55),today=a29ISO(new Date());return pedagogicalNotices57(m,remote55,today,examStatus54(m.events,m.grades,today));
}
function badge57(){const b=document.getElementById('bell57');if(!b)return;const list=notices57();b.querySelector('b').textContent=String(list.filter(x=>x.priority).length||'');b.setAttribute?.('aria-label','Notifications · '+list.filter(x=>x.priority).length+' rappels prioritaires');b.onclick=showNotices57}
function showNotices57(){
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return;
 const list=notices57();let box=document.getElementById('box57');if(!box){box=document.createElement('dialog');box.id='box57';document.body.append(box)}
 box.innerHTML='<div class="a29top"><strong>Notifications</strong><button type="button" id="close57">×</button></div><p><small>Rappels pédagogiques synchronisés. Le compteur indique les rappels prioritaires.</small></p>'+(list.length?list.map((x,i)=>'<button class="item" data-notice57="'+i+'"><strong>'+esc(x.title)+'</strong><small>'+esc(x.body)+(x.date?' · '+esc(date55(x.date)):'')+'</small></button>').join(''):'<p>Aucun rappel ou événement récent.</p>');
 box.querySelector('#close57').onclick=()=>box.close();
 for(const b of box.querySelectorAll('[data-notice57]'))b.onclick=()=>{const n=list[Number(b.dataset.notice57)];box.close();if(n){if(n.view==='agenda'&&n.date){mirrorDate57=a29Parse(n.date);mirrorAgendaMode57='week'}mirrorPage55(n.view)}};
 if(!box.open)box.showModal();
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
function mirrorPage55(view,refresh=false){
 if(!leavePreview68())return;
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized){mirrorMode55=false;remote55=null;return originalGo55('home')}
 if(!remote55)return openMirror63(view);
 const app=document.getElementById('app');if(!app)return;
 const title={agenda:'Agenda',bilan:'Résultats',tasks33:'Mes tâches',digital33:'Intelligence artificielle',formation:'Ma formation',goals33:'Mes objectifs',vacances:'Vacances',review33:'Mon bilan',current:'Aujourd’hui',late:'À rattraper',missing:'Manquants',study:'Étudier',more:'Plus',stats49:'Mon organisation',backup:'Compte et sauvegarde',aiHistory34:'Historique des questions',courses:'Cours et ressources',flash:'Flashcards',releaseHistory39:'À propos · Versions'}[view]||'Suivi';
 currentView='mirror55:'+view;v33Track(currentView,view==='aps1Detail'?aps1Scope:view==='aps3Detail'?aps3Scope:null);navUpdate(['home','agenda','bilan','study','more'].includes(view)?view:['stats49','backup','aiHistory34','courses','flash','releaseHistory39'].includes(view)?'more':['revise','reviseFull','reviseExpress','reviseTools','setup','tests','errors','history','aps1Menu','aps3Menu','aps1Detail','aps3Detail','levels','coverageAudit'].includes(view)?'study':'home');
 app.innerHTML='<div class="v33wrap v33dashboard v53mirror v64stack">'+'<div class="hk66bar"><small>Youssef · Lecture seule</small>'+hkToolbar64()+'<button type="button" id="mirrorRefresh63" aria-label="Actualiser">↻</button></div><div id="mirror55page" class="v64stack'+(view==='home'?' v43home':'')+'"></div></div>';bindHK64(app);app.querySelector('#mirrorRefresh63').onclick=()=>openMirror63(view);if(view==='home')scheduleAppUpdate();
 const body=app.querySelector('#mirror55page');
 if(refresh){const owner=mirrorOwner55;target63(owner).then(target=>cloud.loadSupervision(target)).then(async r=>{if(r.progress&&mirrorMode55&&cloudUser?.uid===owner&&currentView==='mirror55:'+view&&body.isConnected&&!body.querySelector('dialog[open]')&&!body.contains?.(document.activeElement)&&await isHK()){remote55=r.progress;mirrorPage55(view,false)}}).catch(()=>{})}
 if(!remote55){body.textContent='Progression indisponible. Retour à l’accueil pour actualiser.';return}
 const m=mirror53(remote55);try{badge57()}catch{}
 if(view==='home'){body.innerHTML=homeMarkup55(m,mirrorQuote63,'Karim',true);bindHome55(body,m,true);return}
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
 if(view==='bilan'){body.innerHTML=resultsBody55(m.events,m.grades,remote55,mirrorTab55,false);for(const b of body.querySelectorAll('[data-results55]'))b.onclick=()=>{mirrorTab55=b.dataset.results55;mirrorPage55('bilan',false)};return}
 let content='';
 if(view==='tasks33'){mirrorTasks65(body,m);return}
 if(view==='digital33'){window.apsIA70.render(body,remote55,true);return}
 else if(['current','late','missing'].includes(view))content='<section class="v33list">'+items53(m[view])+'</section>';
 else if(view==='formation'){const f=m.formation;content='<section class="v33list">'+[['name','Formation'],['school','Établissement'],['location','Lieu'],['start','Début'],['end','Fin'],['schedule','Horaires'],['program','Programme'],['objectives','Objectifs'],['documents','Documents'],['evaluation','Évaluation']].map(([k,l])=>'<div class="v33row"><span class="v33label"><strong>'+l+'</strong><small>'+esc(f[k]||'À renseigner')+'</small></span></div>').join('')+'</section>'}
 else if(view==='goals33')content='<section class="v33list"><p>Objectif quotidien : '+esc(m.goal.goal||45)+' min de QCM</p>'+Object.entries(m.weeklyGoals).filter(([k,v])=>Number.isFinite(v)).map(([k,v])=>'<p>'+esc(k)+' · '+v+' min</p>').join('')+'</section>';
 else if(view==='vacances')content='<section class="v33list"><p>'+esc(m.vacation.start||'Dates à renseigner')+' — '+esc(m.vacation.end||'')+'</p></section>';
 else if(view==='study'){body.innerHTML=studyMarkup57([{id:'1',name:'APS 1'},{id:'3',name:'APS 3'},...m.modules]).replaceAll('onclick=','data-study57=');for(const b of body.querySelectorAll('[data-study57]'))b.onclick=()=>{const r=b.dataset.study57.match(/^go\('([A-Za-z0-9]+)'\)$/);if(r&&['revise','setup','tests','errors','reviseTools'].includes(r[1]))mirrorPage55(r[1])};return}
 else if(view==='review33')content=resultsBody55(m.events,m.grades,remote55,'practice',false);
 else if(view==='backup')content='<section class="v33list"><div class="v33row"><span class="v33label"><strong>Progression synchronisée</strong><small>Lecture Firebase du profil Youssef</small></span></div><div class="v33row"><span class="v33label"><strong>Sessions QCM</strong><small>'+esc(String(remote55.history?.length||0))+' enregistrées</small></span></div><div class="v33row"><span class="v33label"><strong>Épreuves et notes</strong><small>'+esc(String(m.grades.length))+' note(s) enregistrée(s)</small></span></div></section><p><small>Le compte Google, les sauvegardes locales et les réglages de Youssef ne peuvent pas être modifiés depuis cet espace.</small></p>';
 else if(view==='stats49'){const total=m.groups.reduce((a,g)=>a+g.total,0),done=m.groups.reduce((a,g)=>a+g.done,0);content='<section class="v33grid"><div class="v33tile"><small>Tâches terminées</small><strong>'+done+'/'+total+'</strong></div><div class="v33tile"><small>À rattraper</small><strong>'+m.late.length+'</strong></div><div class="v33tile"><small>QCM enregistrés</small><strong>'+esc(String(remote55.history?.length||0))+'</strong></div></section><h3>Priorités</h3><section class="v33list">'+items53(priorities51(m.priorities,a29ISO(new Date())))+'</section>'}
 else if(view==='more')content=moreMarkup57().replaceAll('onclick=','data-more57=').split('<details class="panel"><summary>Détail des corrections')[0];
 body.innerHTML='<h2>'+esc(title)+'</h2>'+(content||'<p>Cette rubrique ne dispose pas encore d’une consultation en lecture seule.</p>');
 for(const b of body.querySelectorAll('[data-more57]')){const page=b.dataset.page;b.onclick=()=>{if(page==='notify')showNotices57();else mirrorPage55(page)}}

}
home=function(){if(mirrorMode55&&cloudUser?.uid===mirrorOwner55)return mirrorPage55('home');const result=originalHome(),host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){try{renderStudent64(host)}catch{}enhanceHKHome53(host,run).catch(()=>{})}return result};
go=function(view,...args){
 if(mirrorMode55&&cloudUser?.uid===mirrorOwner55)return mirrorPage55(view);
 if(mirrorMode55){if(session?.preview){pauseQcmTime();clearInterval(timer);session=null;}mirrorMode55=false;remote55=null;++mirrorRequest63;document.getElementById('hkPopup64')?.close?.()}
 return originalGo55(view,...args);
};
if(currentView==='home'&&cloudReady){const host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){renderStudent64(host);enhanceHKHome53(host,run).catch(()=>{})}}
