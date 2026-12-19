import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorker} from './worker.mjs';
const now=1_800_000_000, origin='https://ratpi007.github.io', endpoint='https://aps-calendar-relay.fixture.workers.dev/calendar', auth='https://identitytoolkit.googleapis.com/v1/accounts:lookup', db='https://firestore.googleapis.com/v1/projects/aps-study-89baa/databases/(default)/documents/authorizedUsers/';
const url='https://horaires.ecolelasource.ch/Telechargements/ical/Edt_Fixture.ics?version=2026.5.9&icalsecurise='+'a'.repeat(64)+'&param=abcd', ics='BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:fake\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
const enc=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
const claims={aud:'aps-study-89baa',iss:'https://securetoken.google.com/aps-study-89baa',sub:'fixture',iat:now-10,exp:now+3600,auth_time:now-100};
const jwt=(over={})=>enc({alg:'RS256',kid:'fixture'})+'.'+enc({...claims,...over})+'.synthetic';
const token=jwt(),env={FIREBASE_API_KEY:'fixture-key-for-local-testing'};
function req({method='POST',body={url},authToken=token,requestOrigin=origin,path=endpoint}={}){return new Request(path,{method,headers:{Origin:requestOrigin,...(authToken?{Authorization:'Bearer '+authToken}:{}),'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})});}
function fixture({lookupStatus=200,user={localId:'fixture',validSince:String(now-1000)},member=true,memberStatus=200,upstream=ics}={}){
 let calls=[];const handle=makeWorker({clock:()=>now*1000,fetcher:async(target,opts)=>{
  calls.push({target,opts});
  if(target.startsWith(auth))return Response.json({users:[user]},{status:lookupStatus});
  if(target.startsWith(db))return Response.json({fields:{active:{booleanValue:member}}},{status:memberStatus});
  assert.equal(target,url);return new Response(upstream,{headers:{'Content-Type':'text/calendar'}});
 }});return {handle,calls};
}
test('preflight, route and origin fail closed before network',async()=>{
 const {handle,calls}=fixture();
 for(const [request,expected] of [[req({method:'OPTIONS'}),204],[req({requestOrigin:'https://wrong.invalid'}),403],[req({path:endpoint+'/extra'}),404],[req({method:'GET'}),405],[req({authToken:null}),401]])assert.equal((await handle(request,env)).status,expected);
 assert.equal(calls.length,0);
});
test('refuses expired, malformed, wrong-project and future-issued JWTs',async()=>{
 for(const authToken of [jwt({exp:now}),jwt({aud:'wrong'}),jwt({iss:'https://wrong.invalid'}),jwt({iat:now+100}),jwt({auth_time:0}),'invalid']){
  const {handle,calls}=fixture();assert.equal((await handle(req({authToken}),env)).status,401);assert.equal(calls.length,0);
 }
});
test('the official lookup must authenticate the token; disabled, revoked and mismatched accounts fail closed',async()=>{
 for(const options of [{lookupStatus:400},{user:{localId:'other',validSince:'1'}},{user:{localId:'fixture',validSince:'1',disabled:true}},{user:{localId:'fixture',validSince:String(now)}},{user:{localId:'fixture'}}]){
  const {handle,calls}=fixture(options);assert.equal((await handle(req(),env)).status,401);assert.equal(calls.length,1);
 }
});
test('Firestore member must be active using the same user token and security rules',async()=>{
 for(const options of [{member:false},{memberStatus:403},{memberStatus:404}]){
  const {handle,calls}=fixture(options);assert.equal((await handle(req(),env)).status,403);assert.equal(calls.length,2);assert.equal(calls[1].target,db+'fixture');assert.equal(calls[1].opts.headers.Authorization,'Bearer '+token);
 }
});
test('rejects unknown URL, extra fields and oversized request before any remote call',async()=>{
 const {handle,calls}=fixture();
 for(const body of [{url:'https://example.com/'},{url,uid:'other'},{url:'x'.repeat(5000)}])assert.equal((await handle(req({body}),env)).status,400);
 assert.equal(calls.length,0);
});
test('authenticated flow, private no-store response and no token sent to the school',async()=>{
 const {handle,calls}=fixture();const r=await handle(req(),env);
 assert.equal(r.status,200);assert.equal(await r.text(),ics);assert.equal(r.headers.get('cache-control'),'no-store, private');assert.equal(r.headers.get('access-control-allow-origin'),origin);assert.equal(calls.length,3);
 assert.deepEqual(JSON.parse(calls[0].opts.body),{idToken:token});assert.equal(calls[2].opts.redirect,'error');assert.equal(calls[2].opts.credentials,'omit');assert.equal(calls[2].opts.headers.Authorization,undefined);
 assert.equal((await handle(req(),env)).status,429);assert.equal(calls.length,3);
});
test('missing worker key, upstream failure and oversized response are rejected without private error details',async()=>{
 const a=fixture();assert.equal((await a.handle(req(),{})).status,503);assert.equal(a.calls.length,0);
 for(const upstream of ['<html>error</html>', 'x'.repeat(2_000_001)]){
  const {handle}=fixture({upstream});const r=await handle(req(),env);assert.equal(r.status,502);assert.ok(!(await r.text()).includes('icalsecurise'));
 }
});
test('upstream exceptions never disclose the private address',async()=>{
 const handle=makeWorker({clock:()=>now*1000,fetcher:async(target)=>{if(target.startsWith(auth))return Response.json({users:[{localId:'fixture',validSince:'1'}]});if(target.startsWith(db))return Response.json({fields:{active:{booleanValue:true}}});throw Error(url);}});
 const r=await handle(req(),env);assert.equal(r.status,502);assert.ok(!(await r.text()).includes('icalsecurise'));
});
