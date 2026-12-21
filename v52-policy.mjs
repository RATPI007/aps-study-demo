// V52 – read-only supervision and deadline computation (pure, no Firebase writes).
const DAY = 24 * 60 * 60 * 1000;
const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const deadline = s => validDate(s) ? Date.parse(s + 'T23:59:59.999') : NaN;
export const resolved = (k,d) => k === 'events' ? ['Terminé','Annulé'].includes(d.status) : ['done','na'].includes(d.status);
export const task = (k,d,id) => k === 'coaching' ? /^\d+-\d+$/.test(id) : !!(d.task47 || d.planSource || d.resourceTask || d.kind === 'Rapport / travail à rendre' || d.request47);
const due = (k,d) => k === 'coaching' ? d.due : d.assigned71 ? d.deadline48 || '' : d.deadline48 || d.endDate || d.date;
const sorted = records => (Array.isArray(records) ? records : []).filter(r=>r && typeof r.id==='string' && Number.isFinite(Date.parse(r.at))).slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)) || String(a.rev).localeCompare(String(b.rev)));

export function supervisionSnapshot(progress, now=Date.now(), titleFor=()=>null,baseline=[]){
  const result={late:[],history:[],sessions:0,answered:0,weeklySessions:0};
  if(!progress || typeof progress!=='object') return result;
  result.sessions=Array.isArray(progress.history)?progress.history.length:0;
  result.answered=Array.isArray(progress.answers)?progress.answers.length:0;
  result.weeklySessions=(Array.isArray(progress.history)?progress.history:[]).filter(h=>Date.parse(h?.date)>now-7*DAY&&Date.parse(h?.date)<=now).length;
  for(const kind of ['events','coaching']){
    const groups=new Map();
    const actual=Array.isArray(progress.v28Records?.[kind])?progress.v28Records[kind]:[];
    const defaults=kind==='events'?baseline.filter(b=>b?.id&&b?.data&&!actual.some(r=>r.id!==b.id&&r.data?.date===b.data.date&&r.data?.title===b.data.title)):[]; 
    for(const r of sorted([...defaults,...actual])){
      const a=groups.get(r.id)||[];a.push(r);groups.set(r.id,a);
    }
    for(const [id, records] of groups){
      const last=records.at(-1), data=last.data||{};
      if(!task(kind,data,id) || last.deleted || resolved(kind,data)) continue;
      let started=null;
      for(let i=0;i<records.length;i++){
        const rec=records[i], d=rec.data||{}, start=Date.parse(rec.at);
        if(start>now) break;
        if(rec.deleted || resolved(kind,d)){started=null;continue;}
        if(!task(kind,d,id))continue;
        const end=Math.min(now, i+1<records.length ? Date.parse(records[i+1].at) : now);
        const expires=deadline(due(kind,d));
        if(Number.isFinite(expires) && Math.max(expires,start)<end){
          const began=Math.max(expires,start);
          started=started===null?began:Math.min(began,started);
        }
      }
      if(started===null)continue;
      const remaining=Math.max(0,started+2*DAY-now);
      const plan=Date.parse(data.regularization52?.scheduledAt);
      const planned=Number.isFinite(plan)&&plan>=started&&plan<=started+2*DAY;
      result.late.push({kind,id,key:kind+':'+id,planned,scheduledAt:planned?plan:null,title:typeof data.title==='string'?data.title:titleFor(id)||'Tâche',due:due(kind,data),status:data.status||'todo',started,remaining,critical:remaining===0});
    }
    for(const r of sorted(progress.v28Records?.[kind])){
      if(Date.parse(r.at)>now||!task(kind,r.data||{},r.id))continue;
      const d=r.data||{};
      result.history.push({kind,id:r.id,at:r.at,title:typeof d.title==='string'?d.title:titleFor(r.id)||'Tâche',status:r.deleted?'Supprimée':d.status||'todo',due:due(kind,d)||null});
    }
  }
  result.late.sort((a,b)=>a.started-b.started);
  result.history.sort((a,b)=>b.at.localeCompare(a.at));
  return result;
}

export function restriction52(snapshot, overrides=[], now=Date.now()){
 const live=new Set(overrides.filter(o=>o&&typeof o.taskKey==='string'&&Number.isFinite(o.expiresAt)&&o.expiresAt>now).map(o=>o.taskKey));
 const pending=snapshot.late.filter(r=>!live.has(r.key));
 const critical=pending.filter(r=>r.critical);
 const unplanned=pending.filter(r=>!r.planned&&!r.critical);
 return {level:critical.length?2:unplanned.length?1:0,pending,critical,unplanned};
}
export function validPlan52(row, scheduledAt, now=Date.now()){
 return !!row&&!row.critical&&Number.isFinite(scheduledAt)&&scheduledAt>=now&&scheduledAt<=row.started+2*DAY;
}

// Shared presentation; the student gate and HK preview use the identical policy and labels.
export function popupModel64(p){
 if(!p||!p.level)return null;
 const rows=p.pending.filter(r=>!r.planned||r.critical);if(!rows.length)return null;
 const title=p.level===2?'Tâches en retard critique':'Tâches en retard';
 const info=p.level===2?'Délai de 48 h dépassé. La validation des tâches débloque les fonctions. Les cours restent accessibles.':'Les tâches doivent être traitées ou planifiées avant la limite de 48 h. Les cours restent accessibles.';
 return {title,info,rows,signature:p.level+':'+p.pending.map(r=>r.key+':'+r.critical+':'+r.planned).join('|')};
}

// V83 — Nouvelles tâches demandées (HK / parents) pas encore traitées : affichées à l'ouverture, sans bloquer.
// Traitée = date choisie (plus « à programmer »), commentaire laissé, faite ou annulée.
export function freshTasks83(rows){
 return (Array.isArray(rows)?rows:[]).filter(x=>{const d=x?.data||{};return (d.assigned71||['Karim','Parents'].includes(d.request47))&&!['Terminé','Annulé'].includes(d.status)&&d.pending48&&!(String(d.note78||'').trim()&&String(d.note78At||'')<'2026-12-21')})
  .map(x=>({kind:'events',id:x.id,key:'events:'+x.id,title:typeof x.data.title==='string'&&x.data.title?x.data.title:'Tâche',due:x.data.deadline48||'',by:x.data.request47||'',fresh:true}))
  .sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.title.localeCompare(b.title));
}
export function freshModel83(rows){
 if(!rows.length)return null;
 return {title:rows.length>1?'Nouvelles tâches à traiter':'Nouvelle tâche à traiter',info:'Ouvre chaque tâche. Effectue l’action demandée ou programme un créneau dans l’agenda. Les autres menus sont accessibles après traitement.',rows,signature:'fresh:'+rows.map(r=>r.key).join('|')};
}
