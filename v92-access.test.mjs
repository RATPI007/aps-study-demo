import test from 'node:test';import assert from 'node:assert/strict';import {decodeAccess92,lockPayload92,createAccessState92} from './v92-access.mjs';
test('absent means unlocked',()=>assert.deepEqual(decodeAccess92(null),{locked:false,message:''}));
test('lock and unlock preserve no private message when unlocked',()=>{assert.deepEqual(lockPayload92(true,'  message  '),{locked:true,message:'message'});assert.deepEqual(lockPayload92(false,'private'),{locked:false,message:''});assert.equal(decodeAccess92({locked:true,message:'secret'}).message,'secret')});
test('invalid data rejected',()=>{assert.throws(()=>decodeAccess92({locked:'true',message:''}));assert.throws(()=>lockPayload92(true,'a'.repeat(501)))});
test('server states, failure, stale callbacks and identity changes',()=>{let rendered;const s=createAccessState92(x=>rendered=x);let a=s.start('a');assert.equal(s.apply('a',a,{locked:true,message:'private'}),false);s.fail('a',a);assert.equal(rendered.message,'private');let b=s.start('b');assert.equal(s.apply('a',a,null),false);assert.equal(s.apply('b',b,null),true);assert.equal(rendered.locked,false);s.fail('b',b);assert.equal(rendered,null);s.reset();assert.equal(rendered.locked,false)});

test('student gate and principal control: initial and live lock, private message, unlock, account change',async()=>{
 const {allowOpen92,stopAccess92,openControl92}=await import('./v92-access.mjs');
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.handlers={};this.open=false;this.isConnected=true;this.hidden=false;this.textContent='';}
  append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x}
  setAttribute(){} addEventListener(k,fn){this.handlers[k]=fn} showModal(){this.open=true} close(){this.open=false;this.handlers.close?.()} remove(){this.isConnected=false}
 }
 const body=new El('body');let callback,fail,stops=0,starts=0,remote=null;
 Object.assign(globalThis,{document:{body,head:new El('head'),createElement:t=>new El(t)},MutationObserver:class{observe(){}},HTMLDialogElement:El,
 cloudReady:false,cloudUser:{uid:'student'},cloudBusy:false,dirty:false,syncTimer:null,stopOwnProgressWatch:()=>{stops++},startOwnProgressWatch:()=>{starts++},refreshProgress:()=>{},scheduleSync:()=>{},confirm:()=>true});
 const adapter={isStudentAccess92:async id=>id==='student',watchAccess92:(id,fn,onFail)=>{callback=fn;fail=onFail;return ()=>{}},loadAccess92:async()=>remote,setAccess92:async(_,v)=>{remote=v}};
 try{
 const opening=allowOpen92('student',adapter);await Promise.resolve();await Promise.resolve();callback(null);assert.equal(await opening,true);
 const shield=body.children.find(x=>x.id==='access92-shield');assert.ok(shield);assert.equal(shield.open,false);
 cloudReady=true;callback({locked:true,message:'Privé <b>texte</b>'});assert.equal(shield.open,true);assert.equal(shield.children[1].textContent,'Privé <b>texte</b>');assert.equal(stops,1);
 let cancelled=false;shield.handlers.cancel({preventDefault(){cancelled=true}});assert.equal(cancelled,true);
 fail();assert.equal(shield.children[1].textContent,'Privé <b>texte</b>');
 callback({locked:false,message:''});assert.equal(shield.open,false);assert.equal(starts,1);
 stopAccess92();cloudReady=false;
 const lockedOpening=allowOpen92('student',adapter);await Promise.resolve();await Promise.resolve();callback({locked:true,message:'Initial'});assert.equal(await lockedOpening,false);assert.equal(shield.children[1].textContent,'Initial');
 assert.equal(await allowOpen92('parent',adapter),true);assert.equal(shield.open,false);
 await openControl92({adapter,target:'student',verify:async()=>false});assert.equal(body.children.length,1);
 await openControl92({adapter,target:'student',verify:async()=>true});const control=body.children.at(-1),[,,label,toggle]=control.children;assert.equal(toggle.textContent,'Bloquer l’application');label.children[0].value='Message test';await toggle.onclick();assert.deepEqual(remote,{locked:true,message:'Message test'});assert.equal(toggle.textContent,'Débloquer l’application');await toggle.onclick();assert.deepEqual(remote,{locked:false,message:''});
 }finally{stopAccess92()}
});
