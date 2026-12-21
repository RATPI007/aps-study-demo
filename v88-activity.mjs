// V88 — Journal HK : activité de Youssef seulement (ouvertures de l'app, écrans consultés, QCM, temps passé).
// Pas de tâches ni d'actions. Sessions : règle d'inactivité de 30 min (convention des outils d'analyse d'audience).
export const GAP88=30*60000,TAIL88=60000;
const pad=n=>String(n).padStart(2,'0');
export const day88=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
export function device89(ua='',platform='',touch=0){
 if(/iPhone|iPod/i.test(ua))return 'iPhone';
 if(/iPad/i.test(ua)||/Mac/i.test(platform)&&touch>1)return 'iPad';
 if(/Android/i.test(ua))return /Mobile/i.test(ua)?'Android':'Tablette Android';
 if(/Mac/i.test(ua))return 'Mac';if(/Windows/i.test(ua))return 'Windows';return 'Autre appareil';
}
export function decode89(e){try{const d=JSON.parse(e.detail);if(d.v===89&&typeof d.s==='string'&&typeof d.d==='string'&&Number.isFinite(d.t))return d}catch{}return null}
export function events88(audit,history){
 const ev=[],seen=new Set();
 for(const e of Array.isArray(audit)?audit:[]){
  if(!e||!['open','view','task_update','complete','plan'].includes(e.type)||!Number.isFinite(e.at)||e.at<=0)continue;
  if(e.eventId&&seen.has(e.eventId))continue;if(e.eventId)seen.add(e.eventId);
  const d=decode89(e),t=d?.t||e.at,ms=d?.m;
  ev.push({t,kind:d?.a==='active'?'active':e.type,view:String(e.view||'').slice(0,40),device:d?.d||'Non identifié',session:d?.s||'',action:d?.a||'',title:d?.l||'',ms:Number.isFinite(ms)?Math.max(0,Math.min(60000,ms)):0});
 }
 for(const q of Array.isArray(history)?history:[]){const t=Date.parse(q?.date);if(Number.isFinite(t)){const logged=ev.find(e=>e.action==='QCM terminé'&&Math.abs(e.t-t)<10000);if(logged){Object.assign(logged,{kind:'qcm',title:String(q.title||'QCM').slice(0,80),score:Number(q.score),total:Number(q.total)});continue}ev.push({t,kind:'qcm',title:String(q.title||'QCM').slice(0,80),score:Number(q.score),total:Number(q.total),device:'Non identifié',session:'',ms:0})}}
 return ev.sort((a,b)=>a.t-b.t);
}
export function active89(events,from,to){
 const intervals=events.filter(e=>e.kind==='active'&&e.ms>0).map(e=>[Math.max(from,e.t-e.ms),Math.min(to,e.t)]).filter(x=>x[1]>x[0]).sort((a,b)=>a[0]-b[0]);let total=0,end=-Infinity;
 for(const [a,b] of intervals){total+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}return total;
}
export function sessions88(events){
 const out=[],by=new Map();
 for(const e of events){const key=e.session||'legacy';let cur=by.get(key);const gap=cur?e.t-cur.end:Infinity;
 if(!cur||gap>GAP88||(e.kind==='open'&&gap>5*60000)){cur={start:e.t,end:e.t,steps:[],opened:e.kind==='open',device:e.device,measured:!!e.session};out.push(cur);by.set(key,cur)}
 cur.steps.push({...e});cur.end=e.t;
 }
 for(const s of out){s.ms=s.measured?active89(s.steps,-Infinity,Infinity):0;s.screens=new Set(s.steps.filter(x=>x.kind==='view'||x.kind==='open').map(x=>x.view)).size;s.qcm=s.steps.filter(x=>x.kind==='qcm').length}
 return out.sort((a,b)=>a.start-b.start);
}
export function week88(sessions,now,n=7){
 const days=[];const base=new Date(now);base.setHours(12,0,0,0);
 for(let i=n-1;i>=0;i--){const d=new Date(base);d.setDate(d.getDate()-i);const key=day88(d),list=sessions.filter(s=>day88(s.start)===key);days.push({day:key,ms:active89(sessions.flatMap(s=>s.steps),new Date(key+'T00:00:00').getTime(),new Date(key+'T00:00:00').setDate(new Date(key+'T00:00:00').getDate()+1)),sessions:list.slice().reverse()})}
 return days;
}
export function summary88(sessions,now,n=7){
 const week=week88(sessions,now,n),last=sessions.at(-1);
 return {week,last:last?last.end:null,activeDays:week.filter(d=>d.sessions.length).length,ms:week.reduce((a,d)=>a+d.ms,0),count:week.reduce((a,d)=>a+d.sessions.length,0)};
}
export function duration88(ms){const m=Math.floor(ms/60000);if(!m)return ms>0?'< 1 min':'0 min';return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+pad(m%60):'')}
export function ago88(t,now){const m=Math.round((now-t)/60000);if(m<2)return 'à l’instant';if(m<60)return 'il y a '+m+' min';const h=Math.round(m/60);if(h<24)return 'il y a '+h+' h';const d=Math.round(h/24);return 'il y a '+d+' jour'+(d>1?'s':'')}

/* V90 — shared compact counter, read-only rendering. */
export function activeTotals90(audit,now=Date.now()){
 const today=new Date(now);today.setHours(0,0,0,0);const monday=new Date(today);monday.setDate(today.getDate()-(today.getDay()+6)%7);
 const events=events88(audit,[]);
 return {today:active89(events,+today,now),week:active89(events,+monday,now)};
}
export function activityCard90(host){
 const home=host?.matches?.('.home66')?host:host?.querySelector?.('.home66');if(!home)return null;
 let el=home.querySelector('#active89');if(el)return el;
 el=document.createElement('section');el.id='active89';el.className='panel';el.style.cssText='padding:8px 12px;display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;margin:0;font-size:13px';
 el.innerHTML='<strong style="grid-column:1/-1">Temps passé sur APS Study</strong><div><small>Aujourd’hui</small><br><b data-active-today>—</b></div><div><small>Cette semaine</small><br><b data-active-week>—</b></div><small data-active-status style="grid-column:1/-1" role="status">Chargement…</small>';
 const greeting=home.querySelector('.v33greeting');if(greeting)greeting.after(el);else home.prepend(el);return el;
}
export function renderActive90(el,audit,status=''){
 if(!el)return;
 const totals=Array.isArray(audit)?activeTotals90(audit):null;
 el.querySelector('[data-active-today]').textContent=totals?duration88(totals.today):'—';
 el.querySelector('[data-active-week]').textContent=totals?duration88(totals.week):'—';
 const note=el.querySelector('[data-active-status]');note.textContent=status;note.hidden=!status;
}
