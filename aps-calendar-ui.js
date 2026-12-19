/* La Source subscription: credentials stay in per-account browser storage, not in cloud progress. */
(function(root){
  'use strict';
  const core=root.apsCalendarCore,RELAY=/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/calendar$/.test(root.apsCalendarRelayUrl||'')?root.apsCalendarRelayUrl:'';
  const INTERVAL=15*60*1000, RETRY=5*60*1000, pending=new Map();
  const owner=()=>cloudReady&&cloudUser?.uid||null;
  const storageKey=uid=>'aps-study-calendar-subscription:'+uid;
  function config(uid){
    if(!uid)return {};
    try{const v=JSON.parse(localStorage.getItem(storageKey(uid))||'{}');return v.url?{...v,url:core.validateUrl(v.url)}:{};}catch{return {};}
  }
  function write(uid,v){localStorage.setItem(storageKey(uid),JSON.stringify(v));}
  function still(uid,url){return owner()===uid&&config(uid).url===url;}
  function dateLabel(ms){return new Date(ms).toLocaleString('fr-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}
  function status(uid){
    const c=config(uid);
    if(!RELAY)return 'Relais de calendrier non configuré.';
    if(!c.url)return 'Non configuré sur cet appareil';
    if(blocked)return 'Conflit de sauvegarde : actualisation suspendue.';
    if(pending.has(uid))return 'Synchronisation en cours…';
    if(c.error)return c.error+(c.lastSuccess?' · Dernier succès : '+dateLabel(c.lastSuccess):'');
    return c.lastSuccess?'Dernière synchronisation : '+dateLabel(c.lastSuccess):'En attente de synchronisation';
  }
  function refreshStatus(){
    const uid=owner();if(!uid)return;
    document.querySelectorAll('[data-aps-calendar-status]').forEach(el=>el.textContent=status(uid));
    const c=config(uid);
    document.querySelectorAll('[data-aps-calendar-sync]').forEach(el=>{el.hidden=!c.url;el.disabled=!c.url||pending.has(uid)||blocked;});
    const label=document.querySelector('[data-aps-calendar-config-label]');if(label)label.textContent=c.url?'Modifier le lien privé':'Connecter le calendrier';
    const off=document.querySelector('[data-aps-calendar-disconnect]');if(off)off.hidden=!c.url;
  }
  function optionMarkup(){
    if(!owner())return '';
    return '<div class="aps-ical-options"><button type="button" onclick="apsCalendar.open()">Calendrier La Source · Synchronisation</button><small data-aps-calendar-status>'+esc(status(owner()))+'</small></div>';
  }
  function open(){
    const uid=owner();if(!uid)return;
    const dialog=$('#a30dialog'),body=$('#a30body');if(!dialog||!body)return;
    $('#a29editor').innerHTML='';
    body.innerHTML='<div class="a29top"><h3>Calendrier APS – La Source</h3><button type="button" aria-label="Fermer" onclick="a30Close()">✕</button></div><p data-aps-calendar-status role="status"></p><small>Europe/Zurich · Mise à jour à l’ouverture et toutes les 15 min dans l’agenda.</small><div class="row" style="margin:12px 0"><button class="primary" data-aps-calendar-sync type="button" onclick="apsCalendar.syncNow()">Synchroniser maintenant</button><button data-aps-calendar-disconnect type="button" onclick="apsCalendar.disconnect()">Déconnecter</button></div><details id="aps-ical-config" '+(config(uid).url?'':'open')+'><summary data-aps-calendar-config-label>Connecter le calendrier</summary><form id="aps-ical-form" class="a29form" autocomplete="off"><label>Lien iCal privé de La Source<input id="aps-ical-url" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required placeholder="Coller le lien HTTPS officiel"></label><small>Le lien reste dans ce navigateur. Les cours sont synchronisés avec ta sauvegarde APS habituelle et ses autorisations existantes.</small><button class="primary" type="submit">Enregistrer le lien</button></form></details><p id="aps-ical-summary" aria-live="polite"></p><small>Cours synchronisés en lecture seule. Les autres événements et tâches sont conservés.</small>';
    $('#aps-ical-form').onsubmit=e=>{
      e.preventDefault();if(owner()!==uid)return;
      try{
        const input=$('#aps-ical-url'),url=core.validateUrl(input.value),old=config(uid);
        if(old.url&&old.url!==url&&!confirm('Remplacer le lien de calendrier sur cet appareil ? Les anciens événements restent enregistrés.'))return;
        write(uid,old.url===url?old:{url,lastAttempt:0,lastSuccess:0});input.value='';$('#aps-ical-config').open=false;refreshStatus();void syncNow();
      }catch(e){$('#aps-ical-summary').textContent=e.message?.startsWith('Lien iCal')?e.message:'Impossible de mémoriser le lien sur cet appareil.';}
    };
    refreshStatus();
    dialog.addEventListener('close',()=>{if(owner()===uid&&currentView==='agenda'&&!session?.active)agenda();},{once:true});
    if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
  }
  function disconnect(){
    const uid=owner();if(!uid||!config(uid).url)return;
    if(!confirm('Déconnecter la synchronisation sur cet appareil ? Les cours déjà enregistrés et les autres données restent en place.'))return;
    try{localStorage.removeItem(storageKey(uid));const configPanel=$('#aps-ical-config');if(configPanel)configPanel.open=true;refreshStatus();const summary=$('#aps-ical-summary');if(summary)summary.textContent='Lien déconnecté. Événements conservés.';}
    catch{const summary=$('#aps-ical-summary');if(summary)summary.textContent='Impossible de supprimer le lien local.';}
  }
  function apply(feed){
    if(blocked||session?.active)throw Error('Sauvegarde en conflit ou exercice en cours. Réessayez depuis l’agenda.');
    S=readProgress()??S;
    const original=S,result=core.reconcile(S.v28Records?.events||[],a29Rows(),feed,a29ISO(new Date()),Date.now(),v28Id);
    if(!result.changes.length)return result.counts;
    // Never change existing records; append only revisions for the imported source.
    const records=S.v28Records||{},events=[...(records.events||[]),...result.changes];
    const candidate={...S,v28Records:{...records,events}};
    if(new TextEncoder().encode(JSON.stringify(candidate)).length>700000)throw Error('Espace de sauvegarde insuffisant : aucun cours modifié.');
    if(!updateProgress(p=>{p.v28Records??={};(p.v28Records.events??=[]).push(...result.changes);})){
      S=readProgress()??original;throw Error('Sauvegarde locale indisponible : aucun cours modifié.');
    }
    return result.counts;
  }
  function summary(counts){
    const word=(n,one,many)=>n+' '+(n===1?one:many);
    return [word(counts.added,'ajouté','ajoutés'),word(counts.updated,'modifié','modifiés'),word(counts.cancelled,'annulé','annulés'),word(counts.withdrawn,'retiré du flux','retirés du flux'),word(counts.duplicates,'doublon ignoré','doublons ignorés'),word(counts.unchanged,'inchangé','inchangés'),...(counts.retained?[counts.retained+' disparitions inhabituelles : cours conservés, vérification nécessaire']:[])].join(' · ');
  }
  function syncNow(automatic=false){
    const uid=owner(),c=config(uid);
    if(!RELAY||!uid||!c.url||currentView!=='agenda'||session?.active||document.hidden||blocked)return;
    if(pending.has(uid))return pending.get(uid);
    if(automatic&&(Date.now()-(c.lastAttempt||0)<RETRY||Date.now()-(c.lastSuccess||0)<INTERVAL))return;
    try{write(uid,{...c,lastAttempt:Date.now(),error:''});}catch{const el=$('#aps-ical-summary');if(el)el.textContent='Stockage local indisponible.';return;}
    const task=(async()=>{
      try{
        const token=await cloud.calendarToken();
        if(!still(uid,c.url))return;
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);let data;
        try{
          const r=await fetch(RELAY,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({url:c.url}),signal:controller.signal});
          if(!r.ok)throw Error('Relais de calendrier indisponible : anciens cours conservés.');
          if(!/^text\/calendar(?:\s*;|$)/i.test(r.headers.get('Content-Type')||''))throw Error('Réponse du relais invalide : anciens cours conservés.');
          data=await r.text();
        }finally{clearTimeout(timer);}
        if(!still(uid,c.url))return;
        const feed=await core.prepare(data,c.url);
        if(!still(uid,c.url))return;
        if(currentView!=='agenda'||session?.active||document.hidden){write(uid,{...config(uid),lastAttempt:0});return;}
        const counts=apply(feed);
        write(uid,{...config(uid),lastSuccess:Date.now(),error:counts.retained?'Synchronisé avec avertissement : disparitions inhabituelles conservées.':''});
        const el=$('#aps-ical-summary');if(el)el.textContent=summary(counts);
      }catch(e){
        if(!still(uid,c.url))return;
        // Generic messages only: fetch and auth exceptions may contain confidential values.
        const message=/^(?:Relais de calendrier|Réponse du relais|Calendrier ICS|Ce calendrier|Fuseau horaire|Espace de sauvegarde|Sauvegarde)/.test(e?.message||'')?e.message:'Synchronisation indisponible : anciens cours conservés.';
        try{write(uid,{...config(uid),error:message});}catch{}
        const el=$('#aps-ical-summary');if(el)el.textContent=message;
      }finally{
        pending.delete(uid);
        if(owner()===uid){
          refreshStatus();
          if(currentView==='agenda'&&!session?.active&&!document.querySelector('dialog[open]'))agenda();
        }
      }
    })();
    pending.set(uid,task);refreshStatus();return task;
  }
  function onAgenda(){void syncNow(true);}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&owner()&&currentView==='agenda')onAgenda();});
  window.addEventListener('online',()=>{if(owner()&&currentView==='agenda')onAgenda();});
  setInterval(()=>{if(owner()&&currentView==='agenda'&&!document.hidden)onAgenda();},60000);
  root.apsCalendar=Object.freeze({open,optionMarkup,syncNow,disconnect,onAgenda});
})(globalThis);
