// Worker Free relay: no persistent data, no service account and no calendar URL in logs.
import {validateSource, boundedCalendar} from '../calendar-relay/handler.mjs';
const PROJECT='aps-study-89baa', ORIGIN='https://ratpi007.github.io', MAX_REQUEST=4096;
const authHost='https://identitytoolkit.googleapis.com/v1/accounts:lookup';
const firestoreHost='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/authorizedUsers/';
function claimsOf(token,now){
  const parts=token.split('.');
  if(parts.length!==3||parts.some(p=>!/^[A-Za-z0-9_-]+$/.test(p)))throw Error('invalid');
  const decode=p=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
  const h=decode(parts[0]),c=decode(parts[1]);
  if(h.alg!=='RS256'||typeof h.kid!=='string'||!h.kid||c.aud!==PROJECT||c.iss!=='https://securetoken.google.com/'+PROJECT||typeof c.sub!=='string'||!c.sub||c.sub.length>128||!Number.isInteger(c.exp)||c.exp<=now||!Number.isInteger(c.iat)||c.iat>now+60||!Number.isInteger(c.auth_time)||c.auth_time<=0||c.auth_time>now+60)throw Error('invalid');
  // These claims are NOT trusted until the official Firebase backend authenticates the same token.
  return c;
}
async function readBody(req){
  if(Number(req.headers.get('content-length')||0)>MAX_REQUEST||!req.body)throw Error('size');
  const reader=req.body.getReader();let n=0,chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX_REQUEST)throw Error('size');chunks.push(value);}
  }catch(e){await reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}
  const bytes=new Uint8Array(n);let i=0;for(const x of chunks){bytes.set(x,i);i+=x.byteLength;}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export function makeWorker({fetcher=globalThis.fetch,clock=Date.now}={}){
  const attempts=new Map();
  return async function handle(req,env){
    const headers=new Headers({'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Vary':'Origin'});
    const reply=(status,message)=>new Response(JSON.stringify({error:message}),{status,headers:{...Object.fromEntries(headers),'Content-Type':'application/json; charset=utf-8'}});
    if(new URL(req.url).pathname!=='/calendar')return reply(404,'Ressource inexistante');
    if(req.headers.get('Origin')!==ORIGIN)return reply(403,'Origine non autorisée');
    headers.set('Access-Control-Allow-Origin',ORIGIN);
    headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');
    headers.set('Access-Control-Allow-Methods','POST, OPTIONS');
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(req.method!=='POST')return reply(405,'Méthode non autorisée');
    const token=req.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9._~-]{1,4096})$/)?.[1];
    if(!token)return reply(401,'Connexion requise');
    let c,url;
    try{c=claimsOf(token,Math.floor(clock()/1000));}catch{return reply(401,'Connexion non valide');}
    try{if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))throw Error();const body=await readBody(req);if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||!Object.hasOwn(body,'url'))throw Error();url=validateSource(body.url);}
    catch{return reply(400,'Lien de calendrier invalide');}
    const key=env?.FIREBASE_API_KEY;
    if(typeof key!=='string'||!/^[A-Za-z0-9_-]{20,100}$/.test(key))return reply(503,'Relais non configuré');
    const now=clock();for(const [uid,t] of attempts)if(now-t>60000)attempts.delete(uid);
    if(attempts.has(c.sub)&&now-attempts.get(c.sub)<5000)return reply(429,'Réessayez dans quelques instants');
    if(attempts.size>=10000)return reply(503,'Relais momentanément indisponible');
    // No account identifier is accepted from the body. Validate via Google before trusting claims.
    const safe={redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)};
    try{
      const ar=await fetcher(authHost+'?key='+encodeURIComponent(key),{...safe,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token})});
      if(!ar.ok)return reply(401,'Connexion non valide');
      const users=(await ar.json()).users,u=users?.[0];
      if(!Array.isArray(users)||users.length!==1||u?.localId!==c.sub||u.disabled===true||typeof u.validSince!=='string'||!/^\d+$/.test(u.validSince)||!Number.isSafeInteger(Number(u.validSince))||c.auth_time<Number(u.validSince))return reply(401,'Connexion non valide');
      const mr=await fetcher(firestoreHost+encodeURIComponent(c.sub),{...safe,method:'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json'}});
      if(!mr.ok||(await mr.json()).fields?.active?.booleanValue!==true)return reply(403,'Compte non autorisé');
    }catch{return reply(503,'Vérification du compte indisponible');}
    attempts.set(c.sub,now);
    try{
      const upstream=await fetcher(url,{method:'GET',headers:{Accept:'text/calendar'},redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
      const data=await boundedCalendar(upstream);
      headers.set('Content-Type','text/calendar; charset=utf-8');
      return new Response(data,{status:200,headers});
    }catch{return reply(502,'Calendrier officiel momentanément indisponible');}
  };
}
const handle=makeWorker();
export default {fetch(request,env){return handle(request,env);}};
