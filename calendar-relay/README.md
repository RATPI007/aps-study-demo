# APS Study — abonnement au calendrier La Source (branche de développement)

Cette branche ajoute le lien personnel iCal dans **Agenda → Options du calendrier → Calendrier La Source**. Elle ne modifie ni la version de production, ni les règles Firebase, ni les comptes. Le flux officiel n'autorise pas les requêtes cross-origin de GitHub Pages : une fonction HTTPS authentifiée est donc nécessaire.

## Comportement

- L'utilisateur colle **son propre lien HTTPS** dans un champ masqué. Il reste dans le stockage local du navigateur, sous une clé par compte APS. Il n'est pas chiffré par l'application : ne pas utiliser un navigateur partagé sans prendre les précautions adéquates. Déconnecter le lien retire uniquement ce stockage local.
- En ouvrant l'agenda, puis toutes les 15 minutes tant qu'il est affiché, l'application peut demander une actualisation (échec : nouvelle tentative après 5 minutes). Actualisation manuelle disponible. Aucun traitement en arrière-plan lorsque le navigateur est fermé.
- Le relais ne conserve pas le lien. Il vérifie le jeton Firebase, l'autorisation active existante, et refuse les hôtes, chemins et paramètres hors du format attendu de La Source. Pas de redirection ni de proxy public. Le flux et la réponse ne sont pas mis en cache par le code et aucun lien n'est journalisé par celui-ci.
- Les cours sont des enregistrements de l'agenda existant, donc inclus dans les sauvegardes APS normales, avec les permissions déjà en place. Titre, date, heure, lieu et statut sont conservés; ni UID brut, ni lien iCal, ni description HTML ou pièce jointe n'est ajouté au progrès.
- Identifiant dérivé du UID ICS; mises à jour par révision additive, déduplication exacte par titre/date/heure, import en lecture seule. Les cours passés restent inscrits. Un cours futur qui disparaît du flux est marqué « Retiré du flux » (distinct d'une annulation explicite); les disparitions massives sont conservées pour vérification. Aucun événement natif, validation, tâche ou résultat n'est supprimé.
- Les URL ne sont pas synchronisées entre appareils; configurer le lien individuellement sur chaque navigateur souhaitant actualiser. Les événements synchronisés, eux, suivent l'existant Firebase.
- Le parseur accepte les événements explicites et les journées entières, et traduit les heures UTC vers Europe/Zurich. Si le flux contient des règles de récurrence, un fuseau inconnu, un calendrier vide/incomplet ou des dates invalides, aucun changement n'est appliqué. Limites : 2 Mo, 1 000 événements et seuil de sécurité de 700 000 octets pour le document de progrès, afin de laisser de la marge aux métadonnées Firestore. Pas de classification automatique des évaluations à partir d'un intitulé ambigu.

## Tests reproductibles

Depuis la racine : `node --test aps-calendar.test.mjs aps-calendar-ui.test.mjs calendar-relay/handler.test.mjs`.

Dans ce dossier : `npm ci`, `npm test`. Node.js 22 est le runtime de déploiement. Le module de fonction s'importe également localement sans connexion à la production; aucun secret n'est nécessaire aux tests synthétiques.

Les tests contrôlent les révisions, doublons, annulations, stockage, isolation des comptes, rendu logique de l'agenda, validation de l'origine/URL et refus de l'accès non autorisé. Le parcours a aussi été vérifié dans Chromium à une taille mobile et desktop avec un compte et un flux fictifs, sans connexion à Firebase production. Le contrôle de la requête vers le véritable flux a été effectué séparément, sans enregistrer son URL ou son contenu dans le dépôt.

Trois tests de régression historiques échouent aussi sur le code de référence non modifié : v52-gate (helper popupHeader65 manquant dans le test), v53-home (window non simulé), v64-layout-results (ancien libellé attendu). Réparer ces fixtures séparément afin de ne pas toucher aux mécanismes de supervision.

## Déploiement — **non effectué**

Le code utilise Firebase Functions v2, région europe-west1, et le projet APS existant. La fonction vérifie à chaque requête le jeton Firebase (révocation comprise), puis le document d'autorisation existant. Un propriétaire du projet devra vérifier les droits de déploiement, la facturation/quotas et les autorisations du compte de service. Le limiteur de requêtes est seulement par instance : vérifier les quotas et la surveillance avant production.

Après validation explicite, avec un environnement Firebase CLI authentifié disposant des droits appropriés, installer les dépendances et déployer **uniquement** le codebase `aps-calendar` via la configuration isolée `firebase.calendar.json`. Ne pas redéployer les règles, l'hébergement ou les fonctions d'autres codebases. Vérifier l'URL réellement fournie par Firebase et l'origine de GitHub Pages, ainsi que le test de refus d'une requête anonyme. Tester ensuite avec un compte de test autorisé, puis sur iPhone/ordinateur. Ne pas déposer de lien personnel en GitHub, dans un ticket, une variable de build publique ou des logs.

Avant publication, suivre AGENTS.md : reprendre HEAD de main, réconcilier les changements concurrents, attribuer le numéro de version à partir de la dernière version réelle, mettre à jour l'historique et les paramètres de cache des scripts (notamment firebase-sync.js). La présence d'une branche ou PR ne signifie pas que le relais est déployé ni que la production a changé.
