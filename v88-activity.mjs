// V88 — Journal HK : activité de Youssef seulement (ouvertures de l'app, écrans consultés, QCM, temps passé).
// Pas de tâches ni d'actions. Sessions : règle d'inactivité de 30 min (convention des outils d'analyse d'audience).
export const GAP88=30*60000,TAIL88=60000;
const pad=n=>String(n).padStart(2,'0');
export const day88=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
export function events88(audit,history){
 const ev=[];
 for(const e of Array.isArray(audit)?audit:[])if(e&&(e.type==='open'||e.type==='view')&&Number.isFinite(e.at)&&e.at>0)ev.push({t:e.at,kind:e.type,view:String(e.view||'').slice(0,40)});
 for(const q of Array.isArray(history)?history:[]){const t=Date.parse(q?.date);if(Number.isFinite(t))ev.push({t,kind:'qcm',title:String(q.title||'QCM').slice(0,80),score:Number(q.score),total:Number(q.total)})}
 ev.sort((a,b)=>a.t-b.t||(a.kind==='open'?-1:b.kind==='open'?1:0));
 // Doublons (même écran enregistré deux fois de suite en moins de 3 s) retirés.
 return ev.filter((e,i)=>{const p=ev[i-1];return !(p&&p.kind===e.kind&&p.view===e.view&&e.kind!=='qcm'&&e.t-p.t<3000)});
}
export function sessions88(events){
 const out=[];let cur=null;
 for(const e of events){
  const gap=cur?e.t-cur.end:Infinity;
  if(!cur||gap>GAP88||(e.kind==='open'&&gap>5*60000)){cur={start:e.t,end:e.t,steps:[],opened:e.kind==='open'};out.push(cur)}
  cur.steps.push({...e});cur.end=e.t;
 }
 for(const s of out){s.steps.forEach((x,i)=>{const n=s.steps[i+1];x.ms=n?Math.min(n.t-x.t,GAP88):TAIL88});s.ms=s.end-s.start+TAIL88;s.screens=new Set(s.steps.filter(x=>x.kind!=='qcm').map(x=>x.view)).size;s.qcm=s.steps.filter(x=>x.kind==='qcm').length}
 return out;
}
export function week88(sessions,now,n=7){
 const days=[];const base=new Date(now);base.setHours(12,0,0,0);
 for(let i=n-1;i>=0;i--){const d=new Date(base);d.setDate(d.getDate()-i);const key=day88(d),list=sessions.filter(s=>day88(s.start)===key);days.push({day:key,ms:list.reduce((a,s)=>a+s.ms,0),sessions:list.slice().reverse()})}
 return days;
}
export function summary88(sessions,now,n=7){
 const week=week88(sessions,now,n),last=sessions.at(-1);
 return {week,last:last?last.end:null,activeDays:week.filter(d=>d.sessions.length).length,ms:week.reduce((a,d)=>a+d.ms,0),count:week.reduce((a,d)=>a+d.sessions.length,0)};
}
export function duration88(ms){const m=Math.max(1,Math.round(ms/60000));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+pad(m%60):'')}
export function ago88(t,now){const m=Math.round((now-t)/60000);if(m<2)return 'à l’instant';if(m<60)return 'il y a '+m+' min';const h=Math.round(m/60);if(h<24)return 'il y a '+h+' h';const d=Math.round(h/24);return 'il y a '+d+' jour'+(d>1?'s':'')}
