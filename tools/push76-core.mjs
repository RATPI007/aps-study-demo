// V76 — Cœur du robot d'envoi, indépendant de Firebase et de web-push (testé avec des doubles).
import {plan76,cleanPrefs76} from '../v76-push-plan.mjs';
/**
 * @param {object} o
 * @param {object} o.db    Firestore (Admin SDK) ou double compatible
 * @param {Function} o.send async (subscription, message) => void ; lève {statusCode} en cas d'échec
 * @param {number} o.now
 * @param {number} o.window
 * @param {boolean} o.dry  calcule sans envoyer ni écrire
 * @param {Function} o.stamp valeur d'horodatage serveur
 */
export async function run76({db,send,now,window,dry=false,stamp=()=>new Date(),log=console.log,release=null}){
  const devices=await db.collectionGroup('push76').get(),byUser=new Map();
  for(const d of devices.docs){const uid=d.ref.parent.parent?.id;if(!uid)continue;if(!byUser.has(uid))byUser.set(uid,[]);byUser.get(uid).push(d)}
  let total=0,failed=0;
  for(const [uid,list] of byUser){
    const user=db.collection('users').doc(uid);
    const [prog,prefsSnap,sentSnap,assignedSnap]=await Promise.all([
      user.collection('progress').doc('production').get(),
      user.collection('settings76').doc('notifications').get(),
      user.collection('settings76').doc('sent').get(),
      user.collection('assignedTasks71').where('at','>',new Date(now-2*86400000)).get()
    ]);
    const sentMap={...(sentSnap.exists?sentSnap.data()?.keys||{}:{})};
    const assigned=assignedSnap.docs.map(x=>({id:x.id,title:String(x.data().title||''),at:x.data().at?.toMillis?.()??NaN}));
    const messages=plan76({progress:prog.exists?prog.data()?.progress:null,prefs:cleanPrefs76(prefsSnap.exists?prefsSnap.data():null),now,window,sent:new Set(Object.keys(sentMap)),assigned,release});
    if(!messages.length)continue;
    for(const m of messages){
      let delivered=false;
      for(const d of list){
        if(dry){log('[essai] '+m.key+' → '+m.body);delivered=true;continue}
        try{await send(d.data().subscription,m);delivered=true}
        catch(e){if(e?.statusCode===404||e?.statusCode===410){await d.ref.delete();log('Appareil expiré retiré')}else{failed++;let host='?';try{host=new URL(d.data().subscription?.endpoint).host}catch{}log('Envoi échoué '+(e?.statusCode||e?.message)+' · '+m.key+' · '+host+' · '+String(e?.body||'').slice(0,200))}}
      }
      // Une panne passagère : on réessaiera au prochain passage tant que la fenêtre le permet.
      if(delivered){sentMap[m.key]=now;total++}
    }
    for(const k in sentMap)if(sentMap[k]<now-60*86400000)delete sentMap[k];
    if(!dry)await user.collection('settings76').doc('sent').set({keys:sentMap,updatedAt:stamp()});
  }
  log(total+' notification(s) '+(dry?'calculée(s)':'envoyée(s)')+' pour '+byUser.size+' compte(s)'+(failed?', '+failed+' échec(s)':'')+'.');
  return {total,failed,users:byUser.size};
}
