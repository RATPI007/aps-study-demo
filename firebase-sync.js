import {mergeProgress74,equal74} from './v74-sync-merge.mjs?v=74';
import './v73-notice-policy.js?v=73';
import {validateAssignment71,mergeAssignments71} from './v71-assigned.mjs?v=71';
import {cleanPrefs76} from './v76-push-plan.mjs?v=78';
// Draft V4 adapter. Pass the exact Web configuration from Firebase console.
// No invitation secret or privileged credential is embedded in this module.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,browserLocalPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,deleteDoc,onSnapshot,setDoc,runTransaction,serverTimestamp,collection,getDocs,getDocsFromServer,query,orderBy,limit,Timestamp,addDoc,where} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export async function createSync(config) {
  const app=initializeApp(config), auth=getAuth(app), db=getFirestore(app);
  await setPersistence(auth,browserLocalPersistence);
  function uid(){if(!auth.currentUser) throw Error('Connexion requise');return auth.currentUser.uid;}
  function member(){return doc(db,'authorizedUsers',uid());}
  function progress(){return doc(db,'users',uid(),'progress','production');}
  async function assignmentRows(target){const owner=uid();const snap=await getDocsFromServer(collection(db,'users',target,'assignedTasks71'));if(uid()!==owner)throw Error('Compte modifié');return snap.docs.map(x=>({id:x.id,data:x.data()}));}
  async function isStudent71(owner){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(owner));return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')==='3e34fa8e96920d152f53f4e1e9157be4256a4ecc8cddecdb6d818fb98513082d';}
  const accessRef92=target=>{if(typeof target!=='string'||!target||target.length>128||target.includes('/'))throw Error('Compte invalide');return doc(db,'users',target,'access92','control');};
  async function checkHK92(){const owner=uid(),bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(owner));if(uid()!==owner||Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')!=='7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e')throw Error('Action réservée au superviseur principal');return owner;}
  return {
    async isStudentAccess92(account){const owner=uid();if(owner!==account)throw Error('Compte modifié');const yes=await isStudent71(owner);if(uid()!==owner)throw Error('Compte modifié');return yes;},
    async loadAccess92(target){const owner=await checkHK92();if(!await isStudent71(target))throw Error('Compte invalide');const snap=await getDocFromServer(accessRef92(target));if(uid()!==owner)throw Error('Compte modifié');return snap.exists()?snap.data():null;},
    watchAccess92(target,changed,failed){const owner=uid();if(target!==owner)throw Error('Compte invalide');return onSnapshot(accessRef92(target),{includeMetadataChanges:true},snap=>{if(auth.currentUser?.uid!==owner)return;if(snap.metadata.fromCache||snap.metadata.hasPendingWrites){failed();return}changed(snap.exists()?snap.data():null)},failed);},
    async setAccess92(target,data){const owner=await checkHK92();if(!await isStudent71(target)||uid()!==owner)throw Error('Compte invalide');if(typeof data.locked!=='boolean'||typeof data.message!=='string'||data.message.length>500)throw Error('État invalide');await setDoc(accessRef92(target),{locked:data.locked,message:data.locked?data.message:'',updatedAt:serverTimestamp()});if(uid()!==owner)throw Error('Compte modifié');},
    // V76 — notifications iPhone. Un document par appareil, réglages par compte.
    async savePushDevice76(id,sub,label){
      const owner=uid();
      if(!/^[a-z0-9-]{8,40}$/.test(id)||typeof sub?.endpoint!=='string'||!/^https:\/\//.test(sub.endpoint)||typeof sub.keys?.p256dh!=='string'||typeof sub.keys?.auth!=='string')throw Error('Abonnement invalide');
      await setDoc(doc(db,'users',owner,'push76',id),{subscription:{endpoint:sub.endpoint.slice(0,800),keys:{p256dh:sub.keys.p256dh.slice(0,200),auth:sub.keys.auth.slice(0,100)}},label:String(label||'').slice(0,20),updatedAt:serverTimestamp()});
    },
    async deletePushDevice76(id){const owner=uid();if(!/^[a-z0-9-]{8,40}$/.test(id))return;await deleteDoc(doc(db,'users',owner,'push76',id));},
    async loadNotifyPrefs76(){const owner=uid();const snap=await getDocFromServer(doc(db,'users',owner,'settings76','notifications'));if(uid()!==owner)throw Error('Compte modifié');return cleanPrefs76(snap.data());},
    async saveNotifyPrefs76(prefs){const owner=uid(),clean=cleanPrefs76(prefs);await setDoc(doc(db,'users',owner,'settings76','notifications'),{...clean,updatedAt:serverTimestamp()});return clean;},
    async supervisorAccess71(){const owner=uid();const snap=await getDocFromServer(doc(db,'supervisionAccess71',owner));if(uid()!==owner)throw Error('Compte modifié');const d=snap.data();return d?.role==='parent'&&typeof d.studentUid==='string'?{target:d.studentUid,role:'parent'}:null;},
    async assignTask71(target,id,values){
      const owner=uid(),data=validateAssignment71(values);
      if(typeof target!=='string'||!target||target.includes('/')||!/^[-a-f0-9]{36}$/.test(id))throw Error('Tâche invalide');
      const ref=doc(db,'users',target,'assignedTasks71',id);
      if(uid()!==owner)throw Error('Compte modifié');
      try{await setDoc(ref,{...data,createdBy:owner,at:serverTimestamp()});}
      catch(err){const existing=await getDocFromServer(ref).catch(()=>null),d=existing?.data();if(!d||d.createdBy!==owner||Object.keys(data).some(k=>d[k]!==data[k]))throw err;}
      if(uid()!==owner)throw Error('Compte modifié');
    },
    observe: callback=>onAuthStateChanged(auth,callback),
    login:()=>signInWithPopup(auth,new GoogleAuthProvider()),
    logout:()=>signOut(auth),
    async authorized(){const snap=await getDocFromServer(member());return snap.exists()&&snap.data().active===true;},
    async redeem(code){
      code=code.trim();
      if(!code || code.length>128) throw Error('Code invalide');
      await setDoc(doc(db,'inviteAttempts',uid()),{code,at:serverTimestamp()});
      await setDoc(member(),{active:true});
    },
    async audit52(event){
      const actor=uid();
      const payload={eventId:event.id,type:event.type,taskKey:String(event.taskKey||'').slice(0,200),view:String(event.view||'').slice(0,80),detail:String(event.detail||'').slice(0,200),at:serverTimestamp()};
      await addDoc(collection(db,'users',actor,'audit52'),payload);
    },
    async loadAudit52(target){
      const owner=uid();
      const ref=collection(db,'users',target,'audit52'), cutoff=Timestamp.fromMillis(Date.now()-7*86400000);
      const [recent,weekly]=await Promise.all([getDocs(query(ref,orderBy('at','desc'),limit(300))),getDocs(query(ref,where('at','>=',cutoff),orderBy('at','desc')))]);
      if(uid()!==owner)throw Error('Compte modifié');
      const decode=snap=>[...new Map(snap.docs.map(x=>{const d=x.data();return [d.eventId,{...d,at:d.at?.toMillis?.()||0}]})).values()];
      return {recent:decode(recent),weekly:decode(weekly)};
    },
    async loadOverrides52(target=uid()){
      const owner=uid();
      const snap=await getDocs(query(collection(db,'users',target,'overrides52'),orderBy('at','desc'),limit(200)));
      if(uid()!==owner)throw Error('Compte modifié');
      return snap.docs.map(x=>({...x.data(),at:x.data().at?.toMillis?.()||0,expiresAt:x.data().expiresAt?.toMillis?.()||0}));
    },
    async grantOverride52(target,taskKey,reason,hours){
      if(![1,4,12,24].includes(hours)||!reason.trim()||reason.length>1000)throw Error('Dérogation invalide');
      await addDoc(collection(db,'users',target,'overrides52'),{taskKey,reason:reason.trim(),at:serverTimestamp(),expiresAt:Timestamp.fromMillis(Date.now()+hours*3600000-60000)});
    },
    async loadSupervision(target){
      const owner=uid();
      if(typeof target!=='string'||!target||target.length>128||target.includes('/'))throw Error('Compte invalide');
      const snap=await getDocFromServer(doc(db,'users',target,'progress','production'));
      if(uid()!==owner)throw Error('Compte modifié');
      const source=snap.exists()?snap.data().progress??null:null;
      let rows=[];try{rows=await assignmentRows(target)}catch(e){if(e.code!=='permission-denied')throw e;}
      // V79 : l'historique de la cloche de Youssef (même document) pour l'écran Notifications en lecture seule.
      const notices=snap.exists()&&Array.isArray(snap.data().notices72)?snap.data().notices72:[];
      return {version:snap.exists()?snap.data().version:0,progress:mergeAssignments71(source,rows),notices72:notices};
    },
    // V79 : réglages de notifications de Youssef, en lecture seule pour HK et les parents (règle settings76 « allow get: if supervision71 »).
    async loadSupervisionPrefs76(target){
      const owner=uid();
      if(typeof target!=='string'||!target||target.length>128||target.includes('/'))throw Error('Compte invalide');
      const snap=await getDocFromServer(doc(db,'users',target,'settings76','notifications'));
      if(uid()!==owner)throw Error('Compte modifié');
      return snap.exists()?cleanPrefs76(snap.data()):null;
    },
    async load(){
      const owner=uid(),snap=await getDocFromServer(progress()),base=snap.exists()?snap.data():{version:0,progress:null};
      if(uid()!==owner)throw Error('Compte modifié');
      if(await isStudent71(owner)){let rows=[];try{rows=await assignmentRows(owner)}catch(e){if(e.code!=='permission-denied')throw e;}if(uid()!==owner)throw Error('Compte modifié');return {...base,progress:mergeAssignments71(base.progress,rows)};}
      return base;
    },
    async mergeNotices72(rows){
      const owner=uid(),ref=progress();
      return runTransaction(db,async tx=>{
        const snap=await tx.get(ref);if(uid()!==owner)throw Error('Compte modifié');
        const old=snap.data()?.notices72||[];
        const result=globalThis.apsNoticePolicy73.merge(old,rows);
        if(JSON.stringify(old)!==JSON.stringify(result)){
          if(new TextEncoder().encode(JSON.stringify({...snap.data(),notices72:result})).length>850000)throw Error('Historique local : taille de sauvegarde maximale');
          if(snap.exists())tx.update(ref,{notices72:result});
          else tx.set(ref,{version:0,progress:{history:[],answers:[]},notices72:result});
        }
        return result;
      });
    },
    mergeProgress:mergeProgress74,
    equalProgress:equal74,
    watchProgress(target,changed,failed){
      const owner=uid(),who=target??owner;
      if(typeof who!=='string'||!who||who.length>128||who.includes('/'))throw Error('Compte invalide');
      let last;
      return onSnapshot(doc(db,'users',who,'progress','production'),{includeMetadataChanges:true},snap=>{
        if(auth.currentUser?.uid!==owner||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
        const version=snap.exists()?snap.data().version:0;
        if(version===last)return;last=version;changed(version);
      },()=>{if(auth.currentUser?.uid===owner)failed?.();});
    },
    async saveMerged(data,validate){
      const owner=uid(),ref=progress();
      return runTransaction(db,async tx=>{
        const snap=await tx.get(ref);if(uid()!==owner)throw Error('Compte modifié');
        const prior=snap.exists()?snap.data():null,version=prior?.version??0;
        if(!Number.isSafeInteger(version)||version<0)throw Error('Conflit non fusionnable : version invalide');
        const merged=mergeProgress74(prior?.progress??null,data,validate);
        if(prior?.progress&&equal74(prior.progress,merged))return {version,progress:merged};
        // Leave room for Firestore metadata and notifications; never discard records to fit.
        if(new TextEncoder().encode(JSON.stringify({...prior,version:version+1,progress:merged})).length>900000)throw Error('Sauvegarde trop volumineuse : données locales conservées');
        if(snap.exists())tx.update(ref,{version:version+1,progress:merged,updatedAt:serverTimestamp()});
        else tx.set(ref,{version:version+1,progress:merged,updatedAt:serverTimestamp()});
        return {version:version+1,progress:merged};
      });
    },
    async save(data,expectedVersion){
      const ref=progress();
      if(!Array.isArray(data?.history)||!Array.isArray(data?.answers)) throw Error('Données invalides');
      return runTransaction(db,async tx=>{
        const snap=await tx.get(ref), version=snap.exists()?snap.data().version:0;
        if(version!==expectedVersion) throw Error('Conflit : une autre sauvegarde existe. Exporter les données locales avant de restaurer.');
        if(snap.exists())tx.update(ref,{version:version+1,progress:data,updatedAt:serverTimestamp()});else tx.set(ref,{version:version+1,progress:data,updatedAt:serverTimestamp()});
        return version+1;
      });
    }
  };
}

