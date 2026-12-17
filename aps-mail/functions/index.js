const {onDocumentWritten}=require('firebase-functions/v2/firestore');
const {defineString}=require('firebase-functions/params');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getAuth}=require('firebase-admin/auth');
const {requests}=require('./tasks');
initializeApp();
const db=getFirestore(),karim=defineString('APS_KARIM_UID'),student=defineString('APS_YOUSSEF_UID'),since=defineString('APS_START_ISO');
exports.apsTaskEmail=onDocumentWritten({document:'users/{uid}/progress/production',retry:true},async event=>{
 const uid=event.params.uid;
 if(!event.data||uid!==karim.value()||uid===student.value())return;
 const tasks=requests(event.data.before.data(),event.data.after.data(),uid,since.value());
 if(!tasks.length)return;
 const users=await Promise.all([uid,student.value()].map(u=>getAuth().getUser(u)));
 if(users.some(u=>u.disabled||!u.emailVerified||!u.email))return;
 for(const task of tasks){
  const ref=db.collection('apsTaskMail').doc(task.key);
  await db.runTransaction(async tx=>{
   const [mail,source,dest,progress]=await tx.getAll(ref,db.doc('authorizedUsers/'+uid),db.doc('authorizedUsers/'+student.value()),event.data.after.ref);
   if(mail.exists||!source.get('active')||!dest.get('active'))return;
   const latest=requests(event.data.before.data(),progress.data(),uid,since.value()).find(t=>t.key===task.key);
   if(latest)tx.create(ref,{to:[users[1].email],message:latest.message});
  });
 }
});