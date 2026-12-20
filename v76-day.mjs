// V76 : Ma journée (prévu / réalisé). Pure functions: no global state, no writes.
export const statuses76=Object.freeze(['Prévu','Terminé','En partie','Pas fait','Annulé']);
export const answers76=Object.freeze({ok:'Terminé',part:'En partie',no:'Pas fait'});
const excluded76=new Set(['Examen officiel','Résultats officiels','Note hors agenda']);
const iso=d=>d.toISOString().slice(0,10);
export function shiftDay76(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)}
export function minutes76(t){if(!/^\d{2}:\d{2}$/.test(t||''))return null;const [h,m]=t.split(':').map(Number);return h*60+m}
export function duration76(d){const a=minutes76(d.time),b=minutes76(d.endTime);return a!==null&&b!==null&&b>a?b-a:0}
// A slot is a dated, timed, one-off agenda entry the student can report on.
// Titre sans la liste des experts ajoutée par l'import de l'école.
export function cleanTitle83(t){t=String(t||'').trim();const parts=t.split(/\s+-\s+|\s+-$/).map(x=>x.trim()).filter(Boolean);return parts.length>2&&parts.slice(2).some(x=>x.includes(','))?parts.slice(0,2).join(' - '):t.replace(/\s+-$/,'')}
export function isSlot76(x){
 const d=x?.data||{};
 return !!d.date&&!d.allDay&&minutes76(d.time)!==null&&!d.pending48&&(!d.repeat||d.repeat==='none')&&!excluded76.has(d.kind)&&!String(x.id||'').startsWith('official-')&&!d.resourceTask;
}
export function open76(d){return !d.status||d.status==='Prévu'}
// Past slots (before today, within `days` days) still marked Prévu.
export function toFill76(events,today,days=7){
 const since=shiftDay76(today,-days);
 return (events||[]).filter(x=>isSlot76(x)&&open76(x.data)&&x.data.date<today&&x.data.date>=since)
  .sort((a,b)=>a.data.date.localeCompare(b.data.date)||a.data.time.localeCompare(b.data.time));
}
// Entries occurring on `day`, timed first by start time, then all-day entries.
export function dayRows76(events,day,occurs){
 return (events||[]).filter(x=>!x.data.pending48&&x.data.status!=='Annulé'&&(occurs?occurs(x,day):x.data.date===day))
  .sort((a,b)=>(a.data.allDay?'99':a.data.time||'98').localeCompare(b.data.allDay?'99':b.data.time||'98')||String(a.data.title).localeCompare(String(b.data.title)));
}
export function daySummary76(rows){
 const slots=rows.filter(isSlot76),filled=slots.filter(x=>!open76(x.data));
 const done=slots.filter(x=>x.data.status==='Terminé').reduce((n,x)=>n+duration76(x.data),0);
 const part=slots.filter(x=>x.data.status==='En partie').reduce((n,x)=>n+duration76(x.data),0);
 return {slots:slots.length,filled:filled.length,doneMinutes:done,partMinutes:part};
}
export function hours76(min){if(!min)return '0 h';const h=Math.floor(min/60),m=min%60;return h?h+' h'+(m?' '+String(m).padStart(2,'0'):''):m+' min'}
export function tone76(status){return status==='Terminé'?'ok':status==='En partie'?'part':status==='Pas fait'?'no':status==='Annulé'?'off':''}
// Record written when the student answers. Keeps every existing field.
export function answer76(data,key,text,now=new Date().toISOString()){
 const status=answers76[key];if(!status)throw Error('Réponse invalide.');
 const note=String(text||'').trim().slice(0,1000),task=!!(data.task47||data.request47||data.assigned71);
 const out={...data,status,report76:note,report76At:now};
 if(task&&status==='Terminé')out.doneAt78=now.slice(0,10);
 if(task&&note)out.comment47=note;
 return out;
}
