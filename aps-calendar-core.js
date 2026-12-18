/* Official La Source calendar: parse explicit VEVENTs and plan additive account records.
 * No personal URL, raw UID or ICS description is persisted in progress. */
(function(root){
  'use strict';
  const MAX_BYTES=2_000_000, MAX_EVENTS=1000, SOURCE='la-source-ical';
  const fail=()=>{throw Error('Calendrier ICS invalide ou incomplet : aucune modification appliquée.');};
  const unsupported=()=>{throw Error('Ce calendrier contient des répétitions non prises en charge. Les événements existants sont conservés.');};
  const decode=(s='')=>s.replace(/\\([nN,;\\])/g,(_,c)=>/[nN]/.test(c)?'\n':c);
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const dateOK=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
  function shift(s,n){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function stamp(field){
    const m=field?.value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
    if(!m)fail();
    let date=m[1]+'-'+m[2]+'-'+m[3],time=m[4]?m[4]+':'+m[5]:'';
    if(!dateOK(date)||time&&(Number(m[4])>23||Number(m[5])>59||Number(m[6]||0)>59))fail();
    const tz=field.key.match(/(?:^|;)TZID=(?:"([^"]+)"|([^;]+))/i);
    if(tz&&!['Europe/Zurich','Europe/Paris','Europe/Berlin','W. Europe Standard Time','Romance Standard Time'].includes(tz[1]||tz[2]))throw Error('Fuseau horaire ICS non pris en charge. Les événements existants sont conservés.');
    if(m[7]){
      const d=new Date(date+'T'+time+':'+(m[6]||'00')+'Z'),p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));
      date=p.year+'-'+p.month+'-'+p.day;time=p.hour+':'+p.minute;
    }
    return {date,time};
  }
  function splitField(line){
    let quoted=false,at=-1;
    for(let i=0;i<line.length;i++){
      if(line[i]==='"')quoted=!quoted;
      else if(line[i]===':'&&!quoted){at=i;break;}
    }
    if(at<1)return null;
    const key=line.slice(0,at);
    return {name:key.split(';')[0].toUpperCase(),key,value:line.slice(at+1)};
  }
  function parseICS(text){
    if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)fail();
    const lines=text.replace(/^\uFEFF/,'').replace(/\r?\n[ \t]/g,'').split(/\r?\n/).filter(l=>l.trim());
    if(lines[0]?.toUpperCase()!=='BEGIN:VCALENDAR'||lines.at(-1)?.toUpperCase()!=='END:VCALENDAR')fail();
    let stack=[],fields=null,events=[],seen=new Set();
    for(const line of lines){
      const f=splitField(line);
      if(!f)fail();
      if(f.name==='BEGIN'){
        const type=f.value.toUpperCase();
        if(type==='VCALENDAR'&&stack.length||type==='VEVENT'&&(stack.length!==1||stack[0]!=='VCALENDAR'))fail();
        stack.push(type);if(type==='VEVENT')fields=new Map();continue;
      }
      if(f.name==='END'){
        const type=f.value.toUpperCase();
        if(stack.pop()!==type)fail();
        if(type==='VEVENT'){
          if(['RRULE','RDATE','EXDATE','RECURRENCE-ID'].some(k=>fields.has(k)))unsupported();
          const uid=fields.get('UID')?.value.trim(),title=decode(fields.get('SUMMARY')?.value).trim();
          if(!uid||uid.length>512||seen.has(uid)||!title||title.length>500)fail();
          seen.add(uid);
          const a=stamp(fields.get('DTSTART')),b=fields.has('DTEND')?stamp(fields.get('DTEND')):null;
          // Do not guess an end from a DURATION or unsupported time syntax.
          if(!b&&fields.has('DURATION'))unsupported();
          if(b&&(!!a.time!==!!b.time||b.date<a.date||b.date===a.date&&(!a.time||b.time<=a.time)))fail();
          const location=decode(fields.get('LOCATION')?.value).trim();
          if(location.length>1000)fail();
          events.push({uid,data:{title,date:a.date,time:a.time,endDate:b?(a.time?b.date:shift(b.date,-1)):'',endTime:b?.time||'',allDay:!a.time,kind:'Cours',module:'',location,status:fields.get('STATUS')?.value.toUpperCase()==='CANCELLED'?'Annulé':'Prévu',apsCalendar:SOURCE,apsCalendarState:fields.get('STATUS')?.value.toUpperCase()==='CANCELLED'?'cancelled':'active'}});
          fields=null;if(events.length>MAX_EVENTS)fail();
        }
        continue;
      }
      if(stack.at(-1)==='VEVENT'){
        if(fields.has(f.name)&&['UID','DTSTART','DTEND','SUMMARY','LOCATION','STATUS'].includes(f.name))fail();
        fields.set(f.name,f);
      }else if(!stack.length)fail();
    }
    if(stack.length||!events.length)fail(); // A blank or truncated feed never cancels the existing schedule.
    return events;
  }
  function validateUrl(raw){
    try{
      const u=new URL(String(raw).trim());
      if(u.protocol!=='https:'||u.hostname!=='horaires.ecolelasource.ch'||u.port||u.username||u.password||u.hash||!/^\/Telechargements\/ical\/Edt_[A-Za-z0-9_.~-]+\.ics$/.test(u.pathname))throw Error();
      const keys=[...u.searchParams.keys()].sort().join(',');
      if(keys!=='icalsecurise,param,version'||!/^\d+\.\d+\.\d+$/.test(u.searchParams.get('version'))||!(/^[a-f0-9]{32,512}$/i.test(u.searchParams.get('icalsecurise')))||!(/^[a-f0-9]{2,1024}$/i.test(u.searchParams.get('param'))))throw Error();
      return u.href;
    }catch{throw Error('Lien iCal La Source invalide. Utilisez le lien HTTPS officiel fourni par l’école.');}
  }
  async function hash(value){
    const b=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function prepare(text,sourceUrl){
    const scope=await hash(validateUrl(sourceUrl));
    const rows=await Promise.all(parseICS(text).map(async ({uid,data})=>({id:'aps-ical:'+await hash(uid),data:{...data,apsCalendarScope:scope}})));
    return {scope,rows};
  }
  const managed=x=>x?.id?.startsWith('aps-ical:')&&x.data?.apsCalendar===SOURCE;
  const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const duplicateKey=d=>[d.date,d.time||'',norm(d.title)].join('|');
  const latest=records=>{
    const m=new Map();for(const x of records||[]){const old=m.get(x.id);if(!old||x.at+x.rev>old.at+old.rev)m.set(x.id,x);}return m;
  };
  function reconcile(records,nativeRows,feed,today,now,makeRev){
    if(!feed.rows.length||!dateOK(today))fail();
    const old=latest(records),incoming=new Set(feed.rows.map(x=>x.id)),native=new Set(nativeRows.filter(x=>!managed(x)&&x.data?.status!=='Annulé').map(x=>duplicateKey(x.data)));
    const changes=[],counts={added:0,updated:0,cancelled:0,withdrawn:0,duplicates:0,unchanged:0,retained:0};
    function add(row,before){
      if(before&&!managed(before))throw Error('Identifiant de calendrier en conflit : aucun changement appliqué.');
      if(before&&!before.deleted&&Object.keys(row.data).every(k=>before.data[k]===row.data[k])){counts.unchanged++;return;}
      const previous=Date.parse(before?.at||'')||0,at=new Date(Math.max(now,previous+1)).toISOString();
      changes.push({id:row.id,rev:makeRev(),at,data:row.data,deleted:false});
      if(row.data.apsCalendarState==='cancelled')counts.cancelled++;
      else if(row.data.apsCalendarState==='missing')counts.withdrawn++;
      else if(before)counts.updated++;else counts.added++;
    }
    for(const row of feed.rows){
      const before=old.get(row.id);
      if(!before&&native.has(duplicateKey(row.data))){counts.duplicates++;continue;}
      add(row,before);
    }
    const prior=[...old.values()].filter(x=>managed(x)&&!x.deleted&&x.data.apsCalendarScope===feed.scope&&x.data.apsCalendarState==='active'&&(x.data.endDate||x.data.date)>=today);
    const missing=prior.filter(x=>!incoming.has(x.id));
    // A surprising mass disappearance may be a partial server export. Keep the old records.
    if(missing.length>=10&&missing.length>prior.length/2)counts.retained=missing.length;
    else for(const x of missing)add({id:x.id,data:{...x.data,status:'Annulé',apsCalendarState:'missing'}},x);
    return {changes,counts};
  }
  root.apsCalendarCore=Object.freeze({parseICS,validateUrl,prepare,managed,reconcile,MAX_BYTES,SOURCE});
})(globalThis);
