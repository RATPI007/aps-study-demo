import {onRequest} from 'firebase-functions/v2/https';
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {makeCalendarRelay} from './handler.mjs';

initializeApp();
export const apsCalendarRelay=onRequest(
  {region:'europe-west1',cors:false,timeoutSeconds:30,memory:'256MiB',maxInstances:3},
  makeCalendarRelay({
    verifyToken:token=>getAuth().verifyIdToken(token,true),
    authorized:async uid=>(await getFirestore().collection('authorizedUsers').doc(uid).get()).data()?.active===true
  })
);
