// Draft V4 adapter. Pass the exact Web configuration from Firebase console.
// No invitation secret or privileged credential is embedded in this module.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,browserSessionPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,writeBatch,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export async function createSync(config) {
  const app=initializeApp(config), auth=getAuth(app), db=getFirestore(app);
  await setPersistence(auth,browserSessionPersistence);
  function uid(){if(!auth.currentUser) throw Error('Connexion requise');return auth.currentUser.uid;}
  function member(){return doc(db,'authorizedUsers',uid());}
  function progress(){return doc(db,'users',uid(),'progress','test');}
  return {
    observe: callback=>onAuthStateChanged(auth,callback),
    login:()=>signInWithPopup(auth,new GoogleAuthProvider()),
    logout:()=>signOut(auth),
    async authorized(){const snap=await getDocFromServer(member());return snap.exists()&&snap.data().active===true;},
    async redeem(code){
      code=code.trim().toLowerCase();
      if(!/^[a-f0-9]{64}$/.test(code)) throw Error('Code d’invitation invalide');
      const batch=writeBatch(db), user=uid();
      batch.update(doc(db,'invitations',code),{used:true,usedBy:user});
      batch.set(member(),{active:true,invite:code});
      await batch.commit();
    },
    async load(){
      const snap=await getDocFromServer(progress());
      return snap.exists()?snap.data():{version:0,progress:null};
    },
    async save(data,expectedVersion){
      const ref=progress();
      if(!Array.isArray(data?.history)||!Array.isArray(data?.answers)) throw Error('Données invalides');
      return runTransaction(db,async tx=>{
        const snap=await tx.get(ref), version=snap.exists()?snap.data().version:0;
        if(version!==expectedVersion) throw Error('Conflit : une autre sauvegarde existe. Exporter les données locales avant de restaurer.');
        tx.set(ref,{version:version+1,progress:data,updatedAt:serverTimestamp()});
        return version+1;
      });
    }
  };
}
