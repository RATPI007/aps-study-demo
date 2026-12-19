// Dependency-injected HTTPS relay. Never log the request body, Authorization or upstream URL.
const MAX_BYTES=2_000_000, ORIGIN='https://ratpi007.github.io';
export function validateSource(raw){
  try{
    if(typeof raw!=='string'||raw.length>3000)throw Error();
    const u=new URL(raw.trim());
    if(u.protocol!=='https:'||u.hostname!=='horaires.ecolelasource.ch'||u.port||u.username||u.password||u.hash||!/^\/Telechargements\/ical\/Edt_[A-Za-z0-9_.~-]+\.ics$/.test(u.pathname))throw Error();
    if([...u.searchParams.keys()].sort().join(',')!=='icalsecurise,param,version'||!/^\d+\.\d+\.\d+$/.test(u.searchParams.get('version'))||!(/^[a-f0-9]{32,512}$/i.test(u.searchParams.get('icalsecurise')))||!(/^[a-f0-9]{2,1024}$/i.test(u.searchParams.get('param'))))throw Error();
    return u.href;
  }catch{throw Error('invalid-source');}
}
export async function boundedCalendar(response){
  if(!response.ok||!/^text\/calendar(?:\s*;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length')||0)>MAX_BYTES||!response.body)throw Error('upstream');
  const reader=response.body.getReader(),chunks=[];let size=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('size');chunks.push(value);}
  }catch(e){await reader.cancel().catch(()=>{});throw e;}
  finally{reader.releaseLock();}
  const all=new Uint8Array(size);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length;}
  const text=new TextDecoder('utf-8',{fatal:true}).decode(all);
  if(!/^BEGIN:VCALENDAR\r?\n/i.test(text.replace(/^\uFEFF/,''))||!/\r?\nEND:VCALENDAR\s*$/i.test(text)||!/(?:^|\n)BEGIN:VEVENT\r?\n/i.test(text))throw Error('invalid-calendar');
  return text;
}
export function makeCalendarRelay({verifyToken,authorized,fetchUpstream=globalThis.fetch,origin=ORIGIN,clock=Date.now,minInterval=5000}){
  const attempts=new Map();
  return async function handler(req,res){
    res.set('Cache-Control','no-store, private');
    res.set('X-Content-Type-Options','nosniff');
    res.set('Vary','Origin');
    const error=(status,message)=>res.status(status).json({error:message});
    if(req.headers.origin!==origin)return error(403,'Origine non autorisée');
    res.set('Access-Control-Allow-Origin',origin);
    res.set('Access-Control-Allow-Headers','Authorization, Content-Type');
    res.set('Access-Control-Allow-Methods','POST, OPTIONS');
    if(req.method==='OPTIONS')return res.status(204).end();
    if(req.method!=='POST')return error(405,'Méthode non autorisée');
    const bearer=String(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9._~-]{1,4096})$/);
    if(!bearer)return error(401,'Connexion requise');
    let owner;
    try{const user=await verifyToken(bearer[1]);owner=user?.uid;if(typeof owner!=='string'||!owner||!await authorized(owner))return error(403,'Compte non autorisé');}
    catch{return error(401,'Connexion non valide');}
    let url;
    try{
      const raw=req.body;
      if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==1||!Object.hasOwn(raw,'url')||(req.rawBody?.length||0)>4096||JSON.stringify(raw).length>4096)throw Error();
      url=validateSource(raw.url);
    }catch{return error(400,'Lien de calendrier invalide');}
    const now=clock();for(const [uid,at] of attempts)if(now-at>60000)attempts.delete(uid);
    if(attempts.has(owner)&&now-attempts.get(owner)<minInterval)return error(429,'Réessayez dans quelques instants');
    if(attempts.size>=10000)return error(503,'Relais momentanément indisponible');
    attempts.set(owner,now);
    try{
      const response=await fetchUpstream(url,{method:'GET',headers:{Accept:'text/calendar'},redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
      const text=await boundedCalendar(response);
      res.set('Content-Type','text/calendar; charset=utf-8');
      return res.status(200).send(text);
    }catch{return error(502,'Calendrier officiel momentanément indisponible');}
  };
}
