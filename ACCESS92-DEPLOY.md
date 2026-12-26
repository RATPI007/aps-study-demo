# Suspension d’accès — V92
Les règles Firestore existantes doivent autoriser uniquement le superviseur principal à écrire le document privé et le compte étudiant à le lire. Le propriétaire a confirmé leur publication le 26.12.2026 ; le service n'a pas été vérifié par une session authentifiée dans cette intervention.

- Document privé `users/{studentUid}/access92/control` : locked (bool), message (string <= 500), updatedAt (timestamp). L'absence du document signifie accès ouvert.
- Le compte étudiant ne peut pas modifier ce document. Le parent n'a pas accès au message. Le superviseur principal garde les accès de supervision.
- Les règles conditionnent la lecture et les écritures de progression de l'étudiant à l'absence de suspension. Les données ne sont pas supprimées.
- Tests réalisés : 18 tests ciblés, dont accès initial et live simulé, message privé, rôle non autorisé, retour de synchronisation et conservation des données. Contrôle syntaxique des modules et du script principal. Deux tests historiques inchangés échouent en dehors de ce périmètre.
- Avant activation réelle : vérifier l'état « Application accessible » côté superviseur, puis tester la suspension et la réactivation sur les deux appareils d'essai. Aucun état de verrouillage n'a été écrit par l'assistant. Les fichiers statiques publics et caches locaux ne constituent pas une frontière d'autorisation ; la protection des opérations Firestore relève des règles serveur.
- Ne pas publier un message privé ou un identifiant personnel dans GitHub.
