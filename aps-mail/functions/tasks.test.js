const test=require('node:test'),assert=require('node:assert/strict'),{requests}=require('./tasks');
const since='2026-12-17T10:00:00Z',r={id:'a',at:since,data:{task47:true,request47:'Karim',title:'Exemple',deadline48:'2026-12-23',description:'secret'}};
const doc=(...events)=>({progress:{v28Records:{events}}});
const run=(...rs)=>requests(null,doc(...rs),'test',since);
test('création et confidentialité',()=>{const a=run(r);assert.equal(a.length,1);assert.match(a[0].message.text,/23\/12\/2026/);assert(!JSON.stringify(a).includes('secret'));assert.equal(run(r,r)[0].key,a[0].key);assert.equal(run(r,r).length,1)});
test('modification et resynchronisation',()=>assert.deepEqual(requests(doc(r),doc(r,{...r,rev:'b'}),'test',since),[]));
test('annulation, historique et autres tâches',()=>{for(const x of [{...r,deleted:true},{...r,at:'2025-01-01'},...['Annulé','Terminé'].map(status=>({...r,data:{...r.data,status}})),{...r,data:{...r.data,request47:'Youssef'}}])assert.equal(run(x).length,0)});
test('deux tâches distinctes',()=>assert.equal(run(r,{...r,id:'b'}).length,2));