import assert from 'node:assert/strict';
import test from 'node:test';
import './aps-calendar-core.js';
const c=globalThis.apsCalendarCore;
const url='https://horaires.ecolelasource.ch/Telechargements/ical/Edt_Demo.ics?version=2026.5.9&icalsecurise='+ 'a'.repeat(64)+'&param=abcd';
const day='2027-01-10',now=Date.parse('2026-12-18T12:00:00Z');
const cal=(...events)=>['BEGIN:VCALENDAR','VERSION:2.0',...events.flat(),'END:VCALENDAR',''].join('\r\n');
const timed=(uid,title,start='20270110T080000Z',end='20270110T093000Z',extra=[])=>['BEGIN:VEVENT','UID:'+uid,'DTSTART:'+start,'DTEND:'+end,'SUMMARY:'+title,'LOCATION:Salle A\\, étage 1',...extra,'END:VEVENT'];
const allDay=['BEGIN:VEVENT','UID:all-day','DTSTART;VALUE=DATE:20270112','DTEND;VALUE=DATE:20270114','SUMMARY:Congé','END:VEVENT'];
const native={id:'manual',rev:'n',at:'2026-12-18T10:00:00Z',data:{title:'Tâche existante',date:day,kind:'Révision',status:'Terminé'},deleted:false};
const validation={id:'official',data:{title:'Validation APS',date:day,time:'09:00',kind:'Examen officiel'}};
let counter=0;const plan=(old,feed,existing=[native,validation])=>c.reconcile(old,existing,feed,'2026-12-18',now,()=>String(++counter));
test('URL strictement limitée à La Source et champs attendus',()=>{
  assert.equal(c.validateUrl(url),url);
  for(const bad of [url.replace('horaires.ecolelasource.ch','example.com'),url.replace('https:','http:'),url.replace('Edt_Demo.ics','../../test'),url+'&param=12',url.replace('horaires.ecolelasource.ch','horaires.ecolelasource.ch.evil.example'),url.replace('https://','https://user@'),url+'#secret'])assert.throws(()=>c.validateUrl(bad));
});
test('heure UTC, heure d’été, événements journée entière, accents, plis ICS',()=>{
  const p=c.parseICS(cal(timed('x','Cours\\, thème \r\n développé'),timed('y','Été','20270710T080000Z','20270710T090000Z'),allDay));
  assert.equal(p[0].data.time,'09:00');assert.equal(p[0].data.endTime,'10:30');assert.equal(p[0].data.title,'Cours, thème développé');assert.equal(p[0].data.location,'Salle A, étage 1');
  assert.equal(p[1].data.time,'10:00');assert.equal(p[2].data.endDate,'2027-01-13');assert.equal(p[2].data.allDay,true);
});
test('refus des flux vides, incomplets, récurrences, UID dupliqués et dates impossibles',()=>{
  for(const bad of [cal(),cal(timed('x','Cours')).replace('END:VCALENDAR',''),cal(timed('x','Cours'),timed('x','Deux')),cal(timed('x','Cours','20270230T080000Z','20270230T093000Z')),cal(timed('x','Cours','20270110T080000Z','20270110T070000Z')),cal(timed('x','Cours',undefined,undefined,['RRULE:FREQ=WEEKLY']))])assert.throws(()=>c.parseICS(bad));
});
test('UID stable, aucun lien ni description ni UID bruts dans les données',async()=>{
  const a=await c.prepare(cal(timed('secret-uid','Cours',undefined,undefined,['DESCRIPTION:Privé','X-ALT-DESC:<script>test</script>'])),url);
  const b=await c.prepare(cal(timed('secret-uid','Cours modifié')),url);
  assert.equal(a.rows[0].id,b.rows[0].id);assert.equal(a.rows[0].id.length,73);
  const json=JSON.stringify(a);for(const secret of ['secret-uid','icalsecurise','Privé','<script>','Edt_Demo'])assert.ok(!json.includes(secret));
});
test('réconciliation idempotente : aucun changement sur la seconde synchronisation',async()=>{
  const feed=await c.prepare(cal(timed('first','Cours'),allDay),url),first=plan([native],feed);
  assert.equal(first.counts.added,2);assert.equal(first.changes.length,2);
  const records=[native,...first.changes],next=plan(records,feed);
  assert.equal(next.changes.length,0);assert.equal(next.counts.unchanged,2);
  assert.deepEqual(records[0],native);
});
test('changement de salle/horaire avec le même UID, sans modifier les tâches',async()=>{
  const a=await c.prepare(cal(timed('first','Cours')),url),b=await c.prepare(cal(timed('first','Cours','20270110T100000Z','20270110T113000Z')),url);
  const start=plan([native],a),result=plan([native,...start.changes],b);
  assert.equal(result.counts.updated,1);assert.equal(result.changes[0].id,start.changes[0].id);assert.equal(result.changes[0].data.time,'11:00');assert.equal(result.changes[0].deleted,false);assert.ok(result.changes[0].at>start.changes[0].at);
});
test('annulation explicite, événement retiré du flux, et retour au planning',async()=>{
  const a=await c.prepare(cal(timed('one','Cours 1'),timed('two','Cours 2'),timed('three','Cours 3')),url);
  const b=await c.prepare(cal(timed('one','Cours 1',undefined,undefined,['STATUS:CANCELLED']),timed('two','Cours 2')),url);
  const start=plan([native],a),result=plan([native,...start.changes],b);
  assert.equal(result.counts.cancelled,1);assert.equal(result.counts.withdrawn,1);
  assert.ok(result.changes.every(e=>e.data.status==='Annulé'&&!e.deleted&&e.id!=='manual'));
  assert.equal(result.changes.find(x=>x.data.apsCalendarState==='missing').data.status,'Annulé');
  const restored=plan([native,...start.changes,...result.changes],a);assert.equal(restored.counts.updated,2);
});
test('doublon exact avec une validation ou un cours manuel ignoré, origine native inchangée',async()=>{
  const manual={id:'other',data:{title:'Cours',date:day,time:'09:00',kind:'Cours'}};
  const feed=await c.prepare(cal(timed('first','Cours'),timed('second','Validation APS')),url);
  const result=plan([native],feed,[native,validation,manual]);assert.equal(result.counts.duplicates,2);assert.equal(result.changes.length,0);
});
test('absence de cours passés et changement de lien ne retirent pas les anciens événements',async()=>{
  const older=await c.prepare(cal(timed('past','Passé','20260110T080000Z','20260110T093000Z'),timed('next','Cours')),url);
  const first=plan([native],older),different=await c.prepare(cal(timed('other','Cours 2')),url.replace('abcd','def0'));
  assert.equal(plan(first.changes,different).counts.withdrawn,0);
  const same=await c.prepare(cal(timed('next','Cours')),url);assert.equal(plan(first.changes,same).counts.withdrawn,0);
});
test('une disparition massive ne génère aucune annulation automatique',async()=>{
  const f=await c.prepare(cal(...Array.from({length:15},(_,i)=>timed('uid'+i,'Cours '+i))),url),first=plan([native],f);
  const one=await c.prepare(cal(timed('uid0','Cours 0')),url),result=plan(first.changes,one);
  assert.equal(result.counts.retained,14);assert.equal(result.counts.withdrawn,0);assert.equal(result.changes.length,0);
});
