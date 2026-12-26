# Suspension d’accès — prérequis de déploiement
Brouillon uniquement. Ne pas fusionner sur main avant vérification Firebase et validation sur deux appareils.

- Document privé `users/{studentUid}/access92/control` : locked (bool), message (string <= 500), updatedAt (timestamp).
- Règles à intégrer par le propriétaire dans les règles existantes, sans remplacer le reste : lecture du document uniquement pour le compte étudiant concerné et le superviseur principal authentifié; écriture uniquement par ce superviseur pour le compte étudiant concerné; interdire la suppression et les écritures provenant de tout autre compte. Valider les champs exacts et l'horodatage serveur. Vérifier qu'aucune règle englobante ne réautorise ces opérations.
- Les règles de progression doivent aussi être auditées pour empêcher les modifications lorsqu'un accès est suspendu, sans empêcher la lecture du document de contrôle ni la réactivation et sans supprimer ou écraser les données. Ne pas modifier les règles de production sans validation et test d'émulateur.
- Tests indispensables: compte HK, étudiant, parent, compte inconnu, invitations, écriture interdite pour l'étudiant, ouverture après blocage, blocage pendant une session, reprise après déblocage, changement de compte, perte réseau, historique intact. L'interface statique seule ne garantit pas un blocage contre un client modifié.
- Aucun identifiant personnel, texte privé ni règle de production dans le dépôt. Le message personnalisable est écrit uniquement dans le document Firestore privé.
