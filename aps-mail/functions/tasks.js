const {createHash}=require('node:crypto');
function requests(before,after,uid,since){
 if(!Number.isFinite(Date.parse(since)))return [];
 const events=s=>s?.progress?.v28Records?.events||[];
 const old=new Set(events(before).map(r=>r.id)), current=new Map(),first=new Map();
 for(const r of events(after)){
  if(!r.id||old.has(r.id))continue;
  if(!first.has(r.id)||r.at<first.get(r.id).at)first.set(r.id,r);
  if(!current.has(r.id)||r.at>=current.get(r.id).at)current.set(r.id,r);
 }
 const out=[];
 for(const [id,r] of current){
  const d=r.data,initial=first.get(id);
  if(!initial.data?.task47||!(Date.parse(initial.at)>=Date.parse(since))||r.deleted||!d?.task47||!['Karim','Parents'].includes(d.request47)||['Terminé','Annulé'].includes(d.status))continue;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.deadline48)||typeof d.title!=='string'||!d.title.trim())continue;
  const title=d.title.replace(/\s+/g,' ').trim().slice(0,150);
  const date=d.deadline48.split('-').reverse().join('/');
  const text=['Salam Youssef,','','Une nouvelle tâche t’attend.','',title,'Demandée par '+d.request47,'À terminer au plus tard le '+date+'.','','Pense à choisir ton créneau avant cette date.','','APS Study'].join('\n');
  out.push({key:createHash('sha256').update(JSON.stringify([uid,id])).digest('hex'),message:{subject:'APS Study — Nouvelle tâche à programmer',text}});
 }
 return out;
}
module.exports={requests};