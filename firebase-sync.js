import './v73-notice-policy.js?v=73';
import {validateAssignment71,mergeAssignments71} from './v71-assigned.mjs?v=71';
// Draft V4 adapter. Pass the exact Web configuration from Firebase console.
// No invitation secret or privileged credential is embedded in this module.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,browserLocalPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,setDoc,runTransaction,serverTimestamp,collection,getDocs,getDocsFromServer,query,orderBy,limit,Timestamp,addDoc,where} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export async function createSync(config) {
  const app=initializeApp(config), auth=getAuth(app), db=getFirestore(app);
  await setPersistence(auth,browserLocalPersistence);
  function uid(){if(!auth.currentUser) throw Error('Connexion requise');return auth.currentUser.uid;}
  function member(){return doc(db,'authorizedUsers',uid());}
  function progress(){return doc(db,'users',uid(),'progress','production');}
  async function assignmentRows(target){const owner=uid();const snap=await getDocsFromServer(collection(db,'users',target,'assignedTasks71'));if(uid()!==owner)throw Error('Compte modifié');return snap.docs.map(x=>({id:x.id,data:x.data()}));}
  async function isStudent71(owner){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(owner));return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')==='3e34fa8e96920d152f53f4e1e9157be4256a4ecc8cddecdb6d818fb98513082d';}
  return {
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
    async calendarToken(){const owner=uid();const token=await auth.currentUser.getIdToken();if(uid()!==owner)throw Error('Compte modifié');return token;},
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
      return {progress:mergeAssignments71(source,rows)};
    },
    async load(){
      const owner=uid(),snap=await getDocFromServer(progress()),base=snap.exists()?snap.data():{version:0,progress:null};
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
