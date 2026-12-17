# APS Study · Notifications par email

Déploiement indépendant du site. Vérifier les comptes Firebase Auth de Karim et Youssef et les règles d’écriture des documents de progression (chaque utilisateur écrit seulement le sien). Interdire tout accès client à apsTaskMail, y compris dans les règles génériques. Vérifier que seuls les administrateurs gèrent les autorisations des membres.

Installer Firebase Trigger Email avec la collection apsTaskMail et un expéditeur SMTP validé. Ne pas supprimer les documents de la file lors des tentatives de livraison. Configurer APS_KARIM_UID, APS_YOUSSEF_UID et APS_START_ISO (instant UTC de mise en service) dans les paramètres serveur. Confirmer le projet et la région avant déploiement. Ne jamais versionner de secrets.

Depuis functions, exécuter npm install puis npm test. Depuis ce dossier, lancer firebase deploy --only functions:apsmail --project aps-study-89baa. Vérifier la livraison dans un environnement de test avant activation réelle.

Seules les créations familiales du compte configuré sont prises en compte. Aucun lien direct tant que les tâches ne sont pas partagées. Aucune modification de la progression du destinataire.