import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const core=fs.readFileSync(new URL('aps-calendar-core.js',import.meta.url),'utf8'),ui=fs.readFileSync(new URL('aps-calendar-ui.js',import.meta.url),'utf8'),index=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
const url='https://horaires.ecolelasource.ch/Telechargements/ical/Edt_Demo.ics?version=2026.5.9&icalsecurise='+'b'.repeat(64)+'&param=abcd';
const key='aps-study-calendar-subscription:synthetic-account';
const endpoint='https://aps-calendar-relay.fixture.workers.dev/calendar';
const text=(title)=>['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:test-only','DTSTART:20270110T080000Z','DTEND:20270110T093000Z','SUMMARY:'+title,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
function harness(relay=endpoint){
  const db=new Map([[key,JSON.stringify({url})]]);
  const summary={textContent:''},state={feed:text('Cours de test'),failed:false,calls:0,rerenders:0,account:'synthetic-account',beforeFetch:null};
  const original={history:[{title:'QCM test',score:1,total:2}],answers:[],v28Records:{events:[{id:'native',rev:'a',at:'2026-12-18T00:00:00Z',deleted:false,data:{title:'Tâche non modifiée',date:'2027-01-10',kind:'Révision'}}]}};
  const ctx=vm.createContext({console,apsCalendarRelayUrl:relay,crypto:webcrypto,URL,TextEncoder,Intl,Date,Response,AbortController,setTimeout,clearTimeout,setInterval:()=>{},document:{hidden:false,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:()=>{}},window:{addEventListener:()=>{}},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},cloudReady:true,cloudUser:{uid:state.account},cloud:{calendarToken:async()=> 'synthetic-token'},currentView:'agenda',session:null,blocked:false,S:structuredClone(original),$:s=>s==='#aps-ical-summary'?summary:null,esc:s=>String(s),a29ISO:d=>d.toISOString().slice(0,10),v28Id:()=>webcrypto.randomUUID(),agenda:()=>state.rerenders++,
    fetch:async(target,opts)=>{state.calls++;assert.equal(target,endpoint);assert.equal(opts.headers.Authorization,'Bearer synthetic-token');assert.equal(JSON.parse(opts.body).url,url);if(state.beforeFetch)await state.beforeFetch();return new Response(state.feed,{status:state.failed?502:200,headers:{'Content-Type':'text/calendar'}})}
  });
  ctx.readProgress=()=>ctx.S;ctx.a29Rows=()=>ctx.S.v28Records.events;ctx.updateProgress=fn=>{fn(ctx.S);return true};
  vm.runInContext(core,ctx);vm.runInContext(ui,ctx);
  return {ctx,state,db,summary,original};
}
test('automatic sync on agenda, preservation of existing answers/tasks, no credential in progress',async()=>{
  const {ctx,state,summary,original,db}=harness();
  await ctx.apsCalendar.syncNow(true);
  assert.equal(state.calls,1);assert.equal(ctx.S.v28Records.events.length,2);assert.match(summary.textContent,/1 ajouté/);
  assert.deepEqual(ctx.S.history,original.history);assert.deepEqual(ctx.S.v28Records.events[0],original.v28Records.events[0]);assert.ok(!JSON.stringify(ctx.S).includes('icalsecurise'));
  assert.ok(JSON.parse(db.get(key)).lastSuccess>0);
  await ctx.apsCalendar.syncNow(true);assert.equal(state.calls,1);
  await ctx.apsCalendar.syncNow();assert.equal(state.calls,2);assert.equal(ctx.S.v28Records.events.length,2);assert.match(summary.textContent,/1 inchangé/);
});
test('update, failed relay, no cloud overwrite or stale URL in error',async()=>{
  const {ctx,state,summary}=harness();
  await ctx.apsCalendar.syncNow();state.feed=text('Cours déplacé');
  await ctx.apsCalendar.syncNow();assert.equal(ctx.S.v28Records.events.length,3);assert.equal(ctx.S.v28Records.events[2].data.title,'Cours déplacé');
  const previous=JSON.stringify(ctx.S);state.failed=true;await ctx.apsCalendar.syncNow();
  assert.equal(JSON.stringify(ctx.S),previous);assert.match(summary.textContent,/anciens cours conservés/);assert.ok(!summary.textContent.includes('icalsecurise'));
});
test('account switch while fetching cannot change another account',async()=>{
  const {ctx,state,original}=harness();
  let unblock;state.beforeFetch=()=>new Promise(r=>unblock=r);
  const work=ctx.apsCalendar.syncNow();
  while(!unblock)await new Promise(r=>setTimeout(r,1));
  ctx.cloudUser={uid:'another-fixture'};unblock();await work;
  assert.deepEqual(ctx.S,original);
});
test('insufficient progress storage does not mutate data',async()=>{
  const {ctx,summary}=harness();
  ctx.S.padding='x'.repeat(710000);const before=JSON.stringify(ctx.S);await ctx.apsCalendar.syncNow();assert.equal(JSON.stringify(ctx.S),before);assert.match(summary.textContent,/Espace de sauvegarde insuffisant/);
});
test('production markup includes course filter, read-only event details, and no subscription controls in supervisor mirror',()=>{
  const start=index.indexOf('function agendaMarkup57('),end=index.indexOf('\nfunction agenda()',start);
  assert.ok(start>0&&end>start);
  const context=vm.createContext({window:{apsCalendarCore:{managed:()=>false},apsCalendar:{optionMarkup:()=>'<button onclick="test()">Calendrier La Source · Synchronisation</button>'}},a29ISO:d=>d.toISOString().slice(0,10),a29Add:(d,n)=>new Date(+d+n*86400000),a29Fmt:(d,o)=>d.toLocaleDateString('fr-CH',o),a29Parse:s=>new Date(s+'T12:00:00Z'),a29Occurs:()=>false,a29Color:()=>'',a40GridCells:()=>42,a41PlanSummary:()=>'',a29Card:()=>'',isTask47:()=>false,esc:x=>String(x??''),a41Match:()=>true});
  vm.runInContext(index.slice(start,end),context);
  const own=context.agendaMarkup57([],new Date(),'week','all',false),mirror=context.agendaMarkup57([],new Date(),'week','all',true);
  assert.match(own,/Calendrier La Source · Synchronisation/);assert.match(own,/Cours/);assert.doesNotMatch(mirror,/Calendrier La Source · Synchronisation|\bonclick=/);
  assert.match(index,/if\(window\.apsCalendarCore\?\.managed\(existing\)\)return/);
  assert.ok(index.includes("!linked?'<button type=\"button\" onclick=\"a30EditEvent()\">Modifier"));
});

test('without configured relay no token or calendar link is transmitted',async()=>{const {ctx,state,original}=harness('');await ctx.apsCalendar.syncNow();assert.equal(state.calls,0);assert.deepEqual(ctx.S,original);});
