// V76 — Robot d'envoi des notifications iPhone, lancé par GitHub Actions (.github/workflows/push76.yml).
// Gratuit : Firebase reste en formule Spark (aucune Cloud Function), l'envoi passe par le standard Web Push.
// Secrets attendus (Settings > Secrets and variables > Actions du dépôt) :
//   FIREBASE_SERVICE_ACCOUNT  JSON complet de la clé de service Firebase (jamais dans le code)
//   VAPID_PRIVATE_KEY         clé privée Web Push (la clé publique est dans v76-push-config.mjs)
// Option : DRY_RUN=1 pour tout calculer sans rien envoyer ni écrire.
import {initializeApp,cert} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import * as webpush from 'web-push';
import {VAPID_PUBLIC76} from '../v76-push-config.mjs';
import {run76} from './push76-core.mjs';
import {readFileSync} from 'node:fs';

// Dernière version publiée : le robot tourne sur main, release-history.json est donc celui en production.
let release=null;try{const h=JSON.parse(readFileSync(new URL('../release-history.json',import.meta.url),'utf8'));release=Array.isArray(h)?h[0]:null}catch{}

const need=k=>{const v=process.env[k];if(!v){console.error('Secret manquant : '+k);process.exit(1)}return v};
webpush.setVapidDetails('https://ratpi007.github.io/aps-study-demo/',VAPID_PUBLIC76,need('VAPID_PRIVATE_KEY'));
initializeApp({credential:cert(JSON.parse(need('FIREBASE_SERVICE_ACCOUNT')))});
const result=await run76({
  db:getFirestore(),
  now:Date.now(),
  release,
  window:Number(process.env.WINDOW_MIN||20)*60000,
  dry:process.env.DRY_RUN==='1',
  stamp:()=>FieldValue.serverTimestamp(),
  send:(sub,m)=>webpush.sendNotification(sub,JSON.stringify(m),{TTL:3600,urgency:'high'})
});
if(result.failed&&!result.total)process.exitCode=1;
