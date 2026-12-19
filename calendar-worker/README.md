# Relais d’agenda — Cloudflare Workers Free
Alternative à Firebase Functions (qui nécessite la facturation Blaze). Firebase Auth, Firestore, les règles, les comptes et l’hébergement restent inchangés. Aucune bascule de forfait.

## Sécurité et confidentialité
- Le Worker ne traite que POST /calendar (OPTIONS pour le navigateur) depuis l’origine de l’application. Le jeton Firebase est vérifié par l’API Identity Toolkit officielle ; les identifiants d’utilisateur, le projet, l’expiration, l’état désactivé et la révocation (auth_time/validSince) sont contrôlés. Le document authorizedUsers est lu via REST avec le jeton de l’utilisateur et les règles Firestore existantes ; active doit être vrai. Aucun compte de service.
- Seules les URL HTTPS du flux officiel au format strict sont autorisées, sans redirection. Pas de cookie, pas de transmission du jeton à l’école. Taille d’entrée 4 Ko, flux 2 Mo ; erreurs génériques ; réponse sans cache ; observations et URL de prévisualisation désactivées dans la configuration.
- Le lien privé et le jeton transitent par Cloudflare à chaque requête : ne pas activer la journalisation des corps/URL. Aucune persistance du Worker ni publication du lien. Les mêmes limites locales que la PR #15 s’appliquent aux événements.
- Limiteur par instance, non global. Le forfait Free impose ses propres plafonds ; en cas de dépassement le service peut refuser des requêtes. Vérifier les limites réelles de CPU et la latence avec un vrai flux avant publication.

## Tests sans réseau ni comptes
Depuis la racine :
`node --test aps-calendar.test.mjs aps-calendar-ui.test.mjs calendar-relay/handler.test.mjs calendar-worker/worker.test.mjs`

## Déploiement contrôlé — non effectué
1. Utiliser un compte Cloudflare sur Workers Free uniquement ; ne pas souscrire d’offre payante. Garder Firebase Spark.
2. Déployer le Worker depuis la branche de développement via Wrangler, avec le paramètre FIREBASE_API_KEY (clé web du projet déjà utilisée dans l’application ; pas de clé de service). Ne jamais copier un jeton de connexion ni un lien de calendrier dans GitHub. Désactiver logs/observability et vérifier l'absence de route de prévisualisation.
3. L’URL réelle du Worker est nécessaire pour remplir aps-calendar-relay-config.js, sous la forme https://<worker>.<sous-domaine>.workers.dev/calendar. Tant qu’elle est vide, aucune requête de calendrier ni transmission d’identifiant n’est possible.
4. Tester le refus sans jeton, le compte de test autorisé et non autorisé, une révocation, le flux réel, la conservation de toutes les données et l’iPhone. Vérifier en particulier que accounts:lookup renvoie validSince et que les règles permettent la lecture du document d’autorisation propre au compte. Si un contrôle manque, ne pas publier et ne pas assouplir les règles.
5. Ne pas déployer calendar-relay dans Firebase. Ne pas fusionner la PR #15 isolément ; la version de publication doit inclure l’adaptation et suivre AGENTS.md.
