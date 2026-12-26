import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {mergeProgress74,equal74} from './v74-sync-merge.mjs';
const index=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8'),adapter=fs.readFileSync(new URL('./firebase-sync.js',import.meta.url),'utf8'),supervision=fs.readFileSync(new URL('./v52-supervision.mjs',import.meta.url),'utf8');
const valid=p=>!!p&&Array.isArray(p.history)&&Array.isArray(p.answers)&&(!p.v28Records||Object.values(p.v28Records).every(Array.isArray));
const row=(id,rev='r1',deleted=false,at='2026-12-19T11:00:00Z')=>({id,rev,at,deleted,data:{title:id,date:'2026-12-20',kind:'Personnel'}});
const progress=(events=[],extra={})=>({history:[],answers:[],v28Records:{events},...extra});
const records=p=>p.v28Records?.events||[];
const ids=p=>records(p).map(x=>x.id);
const clone=x=>JSON.parse(JSON.stringify(x));
test('two devices create appointments and tasks concurrently without losing either',()=>{
 const remote=progress([row('phone')]),local=progress([row('computer')]);
 const merged=mergeProgress74(remote,local,valid);
 assert.deepEqual(ids(merged),['phone','computer']);
 assert.ok(equal74(merged,mergeProgress74(merged,local,valid)));
 assert.deepEqual(ids(remote),['phone']);assert.deepEqual(ids(local),['computer']);
});
test('edits and tombstones are preserved with immutable event revisions',()=>{
 const original=row('appointment'),edit={...row('appointment','r2',false,'2026-12-19T11:01:00Z'),data:{title:'New title',date:'2026-12-21'}},del=row('appointment','r3',true,'2026-12-19T11:02:00Z');
 const m=mergeProgress74(progress([original,edit]),progress([original,del]),valid);
 assert.deepEqual(records(m).map(r=>r.rev),['r1','r2','r3']);assert.ok(records(m).at(-1).deleted);
});
test('notes, answers, sessions, timings and unknown non-conflicting fields remain present',()=>{
 const a=progress([row('one')],{history:[{title:'test 1'}],answers:[{ok:true}],qcmTimeByDay:{'2026-12-19':5},future:{foo:1}});
 a.v28Records.grades=[row('grade')];const b=progress([row('two')],{history:[{title:'test 2'}],answers:[{ok:false}],qcmTimeByDay:{'2026-12-19':9,'2026-12-18':2}});b.v28Records.coaching=[row('lesson')];b.v28Records.timing49=[row('timer')];
 const m=mergeProgress74(a,b,valid);assert.equal(m.history.length,2);assert.equal(m.answers.length,2);assert.deepEqual(m.qcmTimeByDay,{'2026-12-19':9,'2026-12-18':2});assert.ok(m.v28Records.grades&&m.v28Records.coaching&&m.v28Records.timing49);assert.deepEqual(m.future,{foo:1});
});
test('unknown divergent fields or conflicting immutable revisions fail closed',()=>{
 assert.throws(()=>mergeProgress74(progress([],{unknown:1}),progress([],{unknown:2}),valid),/non fusionnable/);
 assert.throws(()=>mergeProgress74(progress([row('same')]),progress([{...row('same'),data:{title:'different'}}]),valid),/non fusionnable/);
});
function backend(initial=progress()){
 let version=1,remote=clone(initial),queue=Promise.resolve(),watchers=new Set(),offline=false,delay=null;
 return {get version(){return version},get remote(){return clone(remote)},get watchers(){return watchers.size},set offline(v){offline=v},set delay(v){delay=v},
 cloud:{mergeProgress:mergeProgress74,equalProgress:equal74,load:async()=>{if(offline)throw Error('offline');return {version,progress:clone(remote)};},
 watchProgress(_target,changed){watchers.add(changed);return ()=>watchers.delete(changed);},
 saveMerged(data,validate){const task=queue.then(async()=>{if(offline)throw Error('offline');if(delay)await delay();const merged=mergeProgress74(remote,data,validate);if(!equal74(remote,merged)){remote=clone(merged);version++;for(const fn of watchers)fn(version);}return {version,progress:clone(remote)};});queue=task.catch(()=>{});return task;}}
 };
}
function device(server,local,meta,uid='student'){
 const db=new Map(),events=new Map(),timeouts=[],intervals=[],logs=[],ownerKey='aps-study-develop-v2-uid-'+uid;
 if(local)db.set(ownerKey,JSON.stringify(local));
 if(meta)db.set(ownerKey+'-sync',JSON.stringify(meta));
 const ctx=vm.createContext({access92:{allowOpen92:async()=>true},cloud:server.cloud,cloudAuthorized:true,cloudUser:{uid},cloudReady:false,cloudVersion:0,cloudBusy:false,dirty:false,blocked:false,session:null,syncTask:null,syncTimer:null,currentView:'agenda',legacyKey:'aps-study-develop-v2',key:'locked',rotationKey:'',S:progress(),navigator:{onLine:true},document:{hidden:false,activeElement:null,querySelector:()=>null,addEventListener:(name,cb)=>events.set('doc:'+name,cb)},window:{addEventListener:(name,cb)=>events.set(name,cb)},localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},setTimeout:fn=>{timeouts.push(fn);return timeouts.length;},clearTimeout:()=>{},setInterval:fn=>{intervals.push(fn);return intervals.length;},validProgress:valid,recoveryHasData:p=>!!p&&(p.history?.length||p.answers?.length||Object.values(p.v28Records||{}).some(x=>x.length)),archiveRecovery:()=>{},emptyProgress:()=>({history:[],answers:[]}),setStatus:s=>logs.push(s),go:()=>{},home:()=>{},bilan:()=>{},chapters:()=>{},history:()=>{},errors:()=>{},levels:()=>{},agenda:()=>{},v33Tasks:()=>{},v33Category:()=>{},stateKey:()=>ctx.key+'-sync',persistMeta:()=>db.set(ctx.key+'-sync',JSON.stringify({version:ctx.cloudVersion,dirty:ctx.dirty})),readLocal:k=>JSON.parse(db.get(k)||'null'),readProgress:()=>JSON.parse(db.get(ctx.key)||'null')});
 const start=index.indexOf('async function openAccount(){'),end=index.indexOf('function loadCloud(){',start);
 vm.runInContext(index.slice(start,end),ctx);
 return {ctx,db,events,intervals,logs,async open(){await ctx.openAccount();},add(r){const p=ctx.readProgress();p.v28Records??={};(p.v28Records.events??=[]).push(r);ctx.localStorage.setItem(ctx.key,JSON.stringify(p));ctx.S=p;ctx.markDirty();},get local(){return ctx.readProgress();}};
}
test('opening a V73 blocked dirty device reconciles prior local events into current remote',async()=>{
 const server=backend(progress([row('computer')])),phone=device(server,progress([row('phone')]),{dirty:true,version:0});
 await phone.open();assert.equal(phone.ctx.blocked,false);assert.equal(phone.ctx.dirty,true);await phone.ctx.syncNow();assert.deepEqual(ids(server.remote),['computer','phone']);assert.equal(phone.ctx.dirty,false);
});
test('two real client sync functions produce one merged remote, watch and refresh show same agenda',async()=>{
 const server=backend(),a=device(server),b=device(server);await a.open();await b.open();a.add(row('task'));b.add(row('appointment'));
 await Promise.all([a.ctx.syncNow(),b.ctx.syncNow()]);await a.ctx.refreshProgress();await b.ctx.refreshProgress();
 assert.deepEqual(new Set(ids(server.remote)),new Set(['task','appointment']));
 // Wait for possible listener-started refresh already in flight.
 await new Promise(r=>setImmediate(r));await a.ctx.refreshProgress();await b.ctx.refreshProgress();
 assert.deepEqual(new Set(ids(a.local)),new Set(ids(server.remote)));assert.deepEqual(new Set(ids(b.local)),new Set(ids(server.remote)));
});
test('offline event survives and is sent on reconnect; pagehide attempts immediate save',async()=>{
 const server=backend(),a=device(server);await a.open();server.offline=true;a.add(row('offline'));await a.ctx.syncNow();assert.equal(a.ctx.dirty,true);assert.deepEqual(ids(a.local),['offline']);assert.deepEqual(ids(server.remote),[]);
 server.offline=false;a.events.get('pagehide')();await a.ctx.syncNow();assert.deepEqual(ids(server.remote),['offline']);assert.equal(a.ctx.dirty,false);
});
test('local edit made while saving is retained and flushed in next transaction',async()=>{
 const server=backend(),a=device(server);await a.open();let release;server.delay=()=>new Promise(r=>release=r);a.add(row('first'));const saving=a.ctx.syncNow();while(!release)await new Promise(r=>setImmediate(r));a.add(row('second'));server.delay=null;release();await saving;assert.deepEqual(ids(a.local),['first','second']);assert.equal(a.ctx.dirty,true);server.delay=null;await a.ctx.syncNow();assert.deepEqual(ids(server.remote),['first','second']);
});
test('a foreground supervisor watcher updates read-only mirror and defers while dialog open',async()=>{
 let callback,shown=[],remote=progress([row('initial')]),version=1,dialog=false,subscribed=0;
 const c=vm.createContext({Date,mirrorRequest63:1,mirrorMode55:true,mirrorOwner55:'parent',remote55:clone(remote),cloudReady:true,cloudAuthorized:true,cloudUser:{uid:'parent'},currentView:'mirror55:agenda',session:null,document:{hidden:false,activeElement:null,querySelector:()=>dialog?{}:null,addEventListener(){}},window:{addEventListener(){}},setInterval(){},isSupervisor71:async()=>true,cloud:{watchProgress(target,change){assert.equal(target,'student');callback=change;subscribed++;return ()=>subscribed--;},loadSupervision:async()=>({version,progress:clone(remote)})},mirrorPage55:v=>shown.push(v)});
 const start=supervision.indexOf('let mirrorWatch74=null'),end=supervision.indexOf('function hkToolbar64',start);vm.runInContext(supervision.slice(start,end),c);c.startMirrorWatch74('parent','student',1);
 dialog=true;remote=progress([row('initial'),row('new')]);version=2;callback(2);await new Promise(r=>setImmediate(r));assert.equal(shown.length,0);
 dialog=false;await c.refreshMirror74();assert.deepEqual(shown,['agenda']);assert.deepEqual(ids(c.remote55),['initial','new']);
 c.stopMirrorWatch74();assert.equal(subscribed,0);
});
test('adapter uses transaction merge and server-only snapshot guard; no data write from supervisor',()=>{
 assert.match(adapter,/runTransaction\(db,async tx=>\{\s*const snap=await tx.get\(ref\);if\(uid\(\)!==owner\)/);
 assert.match(adapter,/mergeProgress74\(prior\?\.progress\?\?null,data,validate\)/);
 assert.match(adapter,/snap.metadata.fromCache\|\|snap.metadata.hasPendingWrites/);
 assert.match(adapter,/async loadSupervision\(target\)/);
 assert.match(supervision,/startMirrorWatch74\(owner,target,r.version\)/);
});

test('suspended access prevents loading or replacing local progress',async()=>{const server=backend(progress([row('server')])),local=progress([row('local')]),phone=device(server,local,{dirty:true,version:0});phone.ctx.access92.allowOpen92=async()=>false;await phone.open();assert.equal(phone.ctx.cloudReady,false);assert.equal(phone.ctx.key,'locked');assert.deepEqual(JSON.parse(phone.db.get('aps-study-develop-v2-uid-student')),local);assert.equal(server.watchers,0);});
