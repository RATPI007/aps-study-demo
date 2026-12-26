## V92 — 2026-12-26 — HK
**Verrouillage à distance**
- Le superviseur principal peut suspendre et réactiver l’accès depuis le bouton Accès de la vue de supervision.
- Message privé personnalisable, sans code, synchronisé avec Firebase.
- Aucun verrouillage initial ni suppression de données.
- Temps de travail : environ 0,5 h (estimation).

## V91 — 2026-12-22 — HK
**HK Design 2.0**
- Harmonisation visuelle des écrans, navigation Liquid Glass, composants et typographie.
- Thèmes clair et sombre, adaptation aux différentes dimensions et focus clavier.
- Données, historiques, permissions et logique métier conservés.

## V90 — 2026-12-21 — HK
**Temps actif partagé sur l’accueil**
- Même compteur compact aujourd’hui et cette semaine pour le compte étudiant et les superviseurs, en lecture seule côté supervision.

## V89 — 2026-12-21 — HK
**Tâches, agenda et suivi d’activité**
- Parcours obligatoire des tâches corrigé : ouverture directe de l’agenda, enregistrement lié et validation des demandes de création ou modification.
- Notifications de Youssef en lecture seule côté superviseur.
- Journal : type d’appareil, actions et temps actif mesuré ; compteur aujourd’hui et semaine sur l’accueil. Les anciennes durées ne sont pas reconstituées.

## V88 — 2026-12-19 — HK
**Journal HK : vraie supervision de l’activité de Youssef**
- Journal HK refait : l’onglet « Activité » montre seulement l’activité de Youssef (ouvertures de l’app, écrans consultés, QCM terminés, temps passé), sans tâches ni actions.
- En haut : dernière activité, jours actifs, temps dans l’app et nombre de sessions sur 7 jours, puis une barre par jour ; toucher un jour affiche ses sessions, toucher une session affiche les écrans visités avec l’heure et la durée.
- Suivi du jour et Dérogations : plus d’effet de zoom en changeant d’onglet ; chaque onglet tient sur l’écran, avec des pages fixes.
- Temps de travail : environ 0,5 h (estimation).

## V87 — 2026-12-19 — HK
**« Faire maintenant » sur les tâches demandées**
- Fiche d’une tâche demandée : nouveau bouton « ▶ Faire maintenant ». Il ouvre pendant 30 min seulement ce dont la tâche a besoin : l’Agenda au bon jour (Mettre à jour, Ajouter à l’agenda, Compléter), Étudier (Apprendre / Réviser) ou toute l’app (Autre action).
- Un bandeau rouge « Tâche en cours : … · Répondre › » ramène à la fiche pour répondre (date, commentaire ou « C’est fait »).
- Dès que la tâche est traitée, le bandeau disparaît et tous les menus se rouvrent ; les autres menus restent fermés pendant le travail.
- Testé pour les 5 types de tâche, dont « changer les horaires de lundi » (Agenda ouvert sur lundi, horaire modifié et enregistré).
- Temps de travail : environ 0,5 h (estimation).

## V86 — 2026-12-19 — HK
**Accueil superviseur : plus de défilement avec la rangée Créneaux sans réponse**
- Ma journée : les rangées Créneaux sans réponse et Tâches de Youssef sont resserrées quand l’écran est plein, pour que l’Accueil (élève et superviseur) tienne sans défiler sur iPhone.
- Temps de travail : environ 0,5 h (estimation).

## V85 — 2026-12-19 — HK
**Tâche à traiter : menus bloqués jusqu’au traitement**
- Tant qu’une tâche demandée par HK (ou les parents) n’est pas traitée, Youssef ne peut ouvrir aucun autre menu : la fenêtre « Nouvelle tâche à traiter » reste affichée, sans bouton pour la fermer.
- Pour la débloquer, il ouvre la tâche et choisit une des trois réponses : « Je la ferai le… », « Commentaire » ou « C’est fait ». Si la fiche est fermée sans réponse, la fenêtre revient.
- Les vues superviseur et parents ne sont pas concernées.
- Fiche d’un événement : le bouton « Supprimer » n’apparaît plus sur les tâches (seulement sur les événements simples, comme le doublon importé de l’école).
- Temps de travail : environ 0,5 h (estimation).

## V84 — 2026-12-19 — HK
**Nouvelles tâches visibles à l’ouverture, Ma journée plus claire**
- Une tâche ajoutée par HK (ou les parents) s’affiche maintenant à l’ouverture de l’app de Youssef, même sans échéance, tant qu’il ne l’a pas traitée (date choisie, commentaire ou « C’est fait »). La fenêtre se ferme avec ×, elle ne bloque rien.
- Ma journée : les nouvelles tâches à traiter apparaissent en premier (« Nouvelle tâche de Karim… Touche pour la traiter »), aussi dans la vue superviseur.
- Ma journée : les créneaux passés à renseigner sont regroupés sur une ligne « Fait ou pas fait ? » qu’on ouvre d’un toucher ; réponses « Oui, fait », « En partie », « Non ».
- Doublons du planning de l’école (ex. « APS1 - Validation Partie 2 - … » à côté de l’examen officiel du 14.12) : signalés ⚠️ dans Ma journée et dans la fiche de l’événement, avec un bouton « Supprimer » ; c’est à Youssef de les retirer, rien n’est effacé automatiquement. La liste des experts est retirée du titre dans Ma journée.
- Textes plus explicites : « Mes tâches » / « Tâches de Youssef », « sans date », « Tout est à jour ».
- Ouvrir une tâche sans date ne montre plus « Invalid Date » dans l’Agenda.
- Temps de travail : environ 0,5 h (estimation).

## V83 — 2026-12-19 — HK
**Vue superviseur sans défilement, Journal d’activité complet**
- Journal d’activité (vue HK) : trois onglets, Journal, Suivi du jour et Dérogations. Tout le détail est visible sans rien déplier, un onglet à la fois.
- Journal : toutes les activités de Youssef (ouvertures, consultations, tâches, QCM, chronomètres) restent affichées jour par jour, en pages ‹ 1 / N › ; le titre du jour reste visible sur chaque page et les filtres Période / Activité fonctionnent comme avant.
- Suivi du jour : créneaux renseignés et temps réalisé de nouveau affichés directement.
- Accueil (élève et superviseur) : Ma journée en pages quand il y a des créneaux à renseigner, textes longs résumés ; la rangée Objectifs / Formation / Mon bilan et la ligne d’heures restent visibles.
- Écrans vérifiés à la hauteur réelle d’un iPhone (barres du haut et du bas comprises), élève et superviseur : aucun défilement.
- Temps de travail : environ 0,5 h (estimation).

## V82 — 2026-12-19 — HK
**Agenda : toucher une date, plus clair**
- Toucher un jour le sélectionne et affiche ses événements juste en dessous, sans changer de vue : on reste en Semaine ou en Mois.
- « Aujourd’hui » revient au jour même sans réinitialiser la vue ni les filtres ; il est grisé quand on y est déjà.
- Le titre du jour affiché est écrit en entier (ex. « Dimanche 20 décembre », « Aujourd’hui · samedi 19 décembre ») et aujourd’hui est en rouge, comme sur iPhone.
- « Tâches en retard » reste à sa place quel que soit le jour touché (la liste ne bouge plus).
- Balayer l’écran Agenda vers la gauche ou la droite change de semaine ou de mois, au lieu d’ouvrir un autre onglet ; en mode Mois, on arrive sur aujourd’hui dans le mois en cours.
- Vue superviseur › Agenda : même comportement, en lecture seule.
- Temps de travail : environ 0,5 h (estimation).

## V81 — 2026-12-19 — HK
**Agenda repensé, plus simple**
- Agenda : la semaine s’affiche en pastilles comme dans Calendrier sur iPhone (jour choisi en bleu, aujourd’hui en rouge).
- « À programmer », « Tâches en retard » et « Planning de réussite » sont regroupés dans une petite liste qu’on ouvre d’un toucher.
- En dessous, la journée choisie avec les heures à gauche, le statut de chaque créneau et les filtres en petites pastilles.
- Mode Mois : on touche un jour pour voir ses événements ; l’écran tient sans défiler, en clair comme en sombre.
- Vue superviseur › Agenda : même présentation, en lecture seule.
- Temps de travail : environ 0,5 h (estimation).

## V80 — 2026-12-19 — HK
**Écrans sans défilement sur iPhone**
- Chaque écran (élève et vue superviseur) tient maintenant sur un écran d’iPhone, sans défiler vers le bas ; aucune fonction retirée.
- Les rubriques qui ne tiennent pas sont repliées en lignes « titre › » : un toucher les ouvre, une seule reste ouverte à la fois.
- Les longues listes (Mes erreurs, Historique, Nouveautés, Mes cours, catégories de tâches…) passent en pages ‹ 1 / N ›, dont la taille s’adapte à l’écran.
- Mise en page plus compacte : en-tête réduit, Accueil resserré (compteurs, Ma journée, raccourcis), textes longs résumés sur 2 lignes (toucher pour lire la suite).
- La ligne « heures de travail » se met à jour aussi dans la vue superviseur.
- Temps de travail : environ 1 h (estimation).

## V79 — 2026-12-19 — HK
**Vue superviseur complète en lecture seule**
- Vue superviseur › Plus : les boutons (Notifications, Sauvegarde, Flashcards, Questions IA, Mon organisation, Vacances, Nouveautés) ouvrent de nouveau leur écran en lecture seule, avec le profil de Youssef.
- Vue superviseur › Notifications : nouvel écran avec les notifications reçues par Youssef (non lues signalées) et ses réglages, grisés.
- Vue superviseur › Mon bilan : onglets Officiels, Entraînement et Progression actifs ; Progression mène aux niveaux, aux chapitres, à l’historique et aux erreurs.
- Vue superviseur › Agenda : boutons inactifs retirés ; plus aucune page « sans consultation en lecture seule ».
- Temps de travail : environ 0,5 h (estimation).

## V78 — 2026-12-19 — HK
**Notifications 24 h sur 24, tâches et agenda simplifiés**
- Notifications reçues 24 h sur 24 par défaut ; l’ancien silence imposé de 21 h à 8 h est retiré.
- Plus › Notifications : chacun choisit ses heures de silence (début et fin) ; les rappels tombant dans la plage sont reportés à sa fin.
- Tâches : ouvrir une tâche ne la clôture plus. La fiche propose « Je la ferai le… », « Commentaire » et « C’est fait » (la date est enregistrée).
- Suivi HK : liste des tâches demandées avec ce qui a été choisi ; celles pas encore traitées apparaissent en premier.
- Agenda : Import et Export regroupés dans un bouton « ICS » ; semaine, Aujourd’hui et Sem./Mois sur une seule ligne.
- Vue superviseur : la ligne « temps de travail » s’affiche aussi sur l’Accueil du superviseur.
- Temps de travail : environ 0,5 h (estimation).

## V77 — 2026-12-19 — HK
**Accueil style Apple, Résultats repensés et temps de travail**
- Accueil au style Apple : grand titre, couleurs iOS, cartes arrondies, Ma journée plus lisible et barre d’onglets en verre ; aucune fonction ni donnée modifiée.
- Résultats : prochaine étape en haut, examens officiels par statut ou par module avec la moyenne pondérée, entraînement par dernier score et tendance.
- Agenda : un examen importé du calendrier de l’école n’apparaît plus en double avec l’examen officiel du même jour ; aucune donnée effacée.
- Notifications : nouvelle option « Nouvelle version », activée par défaut ; temps de travail affiché sur l’Accueil et détaillé dans Nouveautés.
- Temps de travail : environ 0,5 h (estimation).

## V76 — 2026-12-19 — HK
**Ma journée, notifications iPhone et examens officiels**
- Ma journée remplace le carrousel de l’accueil : créneaux passés à renseigner (Fait, En partie, Pas fait), sélecteur Calendrier | Tâches dans l’Agenda, suivi par jour dans le Journal HK, parents en lecture seule.
- Notifications sur iPhone, même app fermée : rappel avant chaque tâche, récap du matin, examens, nouvelle tâche de HK, silence de 21 h à 8 h ; app installable sur l’écran d’accueil, envoi gratuit sans changement de formule Firebase.
- Menu Plus réorganisé (Réglages, Outils, À propos) avec un écran Notifications ; doublons retirés, aucune fonction supprimée.
- Agenda et Examens blancs alignés sur les consignes officielles APS 1 et APS 3 (horaires, lieu, prochain examen).

## V75 — 2026-12-19 — HK
**Import manuel du planning**
- Import ICS / CSV visible dans Agenda, avec aperçu et contrôle des doublons.
- Sauvegarde locale suivie d’une vérification Firebase ; statut explicite si la synchronisation reste en attente.
- Options visibles en supervision, sans modification du planning ; aucun abonnement au calendrier de l’école.

## V74 — 2026-12-19 — HK
**Synchronisation entre appareils**
- Fusion des sauvegardes concurrentes sans suppression des tâches, rendez-vous, résultats et révisions.
- Actualisation de l’agenda et de la supervision lorsque les données changent sur Firebase.
- Reprise des sauvegardes en attente après une reconnexion ; aucun changement des règles, comptes ou quotas Firebase.

## V73 — 2026-12-18 — HK
- Correction du compteur : historique antérieur V72 lu, nouvelles actions non lues.
- Rappels séparés et annonces de versions retirées des notifications.
- Même politique de fusion sur appareil et Firebase, sans changer les permissions.

## V72 — 2026-12-18 — HK
- Refonte pédagogique IA : définitions, exemples, glossaire et historique des acquis antérieurs.
- Historique des notifications par compte, état de lecture synchronisé et rappels distincts.
- Menu Plus simplifié ; aucun changement aux identifiants Firebase.

# Historique

## V71 — 2026-12-18 — HK
**Attribution de tâches et supervision familiale**
- Création de tâches depuis Accueil, Tâches et Agenda, avec cinq catégories et échéance facultative.
- Lecture et attribution autorisées pour les superviseurs désignés ; notes et historique protégés.
- Tâches reçues dans l’espace étudiant, notification dans la cloche, planification et compte rendu.
- Aucune suppression ni réinitialisation des données existantes.
- Récupération manuelle des anciennes demandes du compte superviseur non retrouvées chez l’étudiant, sans duplication automatique.

## V70 — 2026-12-18 — HK
**Nouveau parcours Intelligence artificielle**
- Huit modules en cartes, cinq notions par module, navigation Précédent/Suivant et exemples de prompts.
- 240 situations de QCM : 10 questions par module, validation à 80 %, corrections et notions à revoir.
- Examen final de 25 questions, historique des tentatives, modes étudiant et essai HK sans écriture sur le profil étudiant.
- Conservation des anciennes expériences et données existantes.

## V69 — 2026-12-18 — HK
**Visibilité des tâches et accueil**
- Tâches personnelles et demandes anciennes visibles dans les catégories et l’agenda.
- Échéances et tâches à programmer incluses dans les compteurs du jour et du retard ; accès direct depuis l’accueil.
- Aucune création, suppression ou modification des enregistrements existants.
- Cloche de notifications rétablie dans la supervision HK.
- Bouton d’information compact et carrousel des tâches ouvertes, automatique et manuel.

## V68 — 2026-12-18 — HK
**QCM identiques et mode essai**
- Même catalogue et mêmes écrans QCM pour les chapitres et PDF APS1/APS3.
- QCM libre, révision express, parcours et examens blancs accessibles en mode essai HK.
- Réponses, résultats, temps et rotation des questions d’essai non sauvegardés ; historique étudiant inchangé.

## V67 — 2026-12-18 — HK
**Informations simplifiées et assistant IA**
- Bouton d’information discret et explications courtes, sans prénom.
- Assistant ChatGPT accessible aussi en supervision, avec contexte de la page et historique propre au compte.
- Restrictions, données et historique existants conservés.

## V66 — 2026-12-18 — HK
**Accueil compact et journal d’activité**
- Accueil optimisé pour l’iPhone, détails sur demande.
- Supervision HK centrée sur le journal d’activité et ses filtres.
- Conservation des droits, dérogations et données existantes.

## V65 — 2026-12-18 — HK
**Tâches et navigation**
- Fenêtres de retard compactes avec informations à la demande.
- Accès direct aux tâches et grille adaptative par catégorie.
- Tâches de l’agenda et navigation horizontale harmonisées.

## V64 — 2026-12-18 — HK
**Suivi pédagogique et résultats**
- Interface et navigation harmonisées.
- Organisation chronologique des résultats.
- Amélioration de la consultation.

## V63 — 2026-12-18 — HK
**Navigation et accès**
- Accès inter-appareils amélioré.
- Consultation des rubriques de révision et des résultats.

## V62 — 2026-12-18 — HK
**Harmonisation des espaces**
- Présentation commune et navigation améliorée.
- Notifications réservées au profil étudiant.

## V61 — 2026-12-18 — HK
**Présentation du suivi pédagogique**
- Organisation des résultats et des statistiques.
- Consultation détaillée des apprentissages et exercices.
- Affichage des durées enregistrées.

## V60 — 2026-12-18 — HK
**Personnalisation de l’accueil**
- Accueil adapté au profil et raccourcis de navigation simplifiés.

## V59 — 2026-12-18 — HK
**Harmonisation des rubriques**
- Navigation et consultation simplifiées.
- Accès aux informations pédagogiques et aux ressources.

## V58 — 2026-12-18 — HK
**Stabilité de l’interface**
- Correction du chargement après mise à jour.
- Indicateurs de progression et actualisation améliorés.

## V57 — 2026-12-17 — HK
**Harmonisation de la navigation**
- Présentation commune du calendrier.
- Améliorations des rappels pédagogiques et des menus.

## V56 — 2026-12-17 — HK
**Organisation des rubriques**
- Clarification du parcours d’études et de son organisation.

## V55 — 2026-12-17 — HK
**Améliorations de l’interface et des résultats**
- Présentation harmonisée de l’accueil.
- Résultats reliés au calendrier annuel.
- Modification simplifiée des notes existantes.

## V54 — 2026-12-17 — HK
**Améliorations des résultats**
- Cohérence entre l’agenda et les résultats officiels.
- Affichage des notes à renseigner.

## V53 — 2026-12-17 — HK
**Améliorations de l’interface et du suivi**
- Navigation et préférences simplifiées.
- Adaptation automatique au mode clair ou sombre.
- Actualisation des indicateurs et de l’affichage.

## V52 — 2026-12-17 — HK
**Organisation et suivi des tâches**
- Gestion des échéances améliorée.
- Améliorations de l’organisation et du suivi pédagogique.

## V51 — 2026-12-17 — HK
**Accueil et suivi du parcours IA**
- Trois priorités maximum, avec échéances relatives et accès à toutes les tâches.
- Le compteur IA prend en compte les exercices, les révisions de cartes et les validations. Sans activité enregistrée, le suivi commence le 15 décembre 2026.

## V49 — 2026-12-17 — HK
**Mon organisation**
- Menu Plus réorganisé, statistiques par demandeur et bilan hebdomadaire.
- Les ouvertures de tâches sont enregistrées sur le compte. Le chronomètre démarre manuellement et continue jusqu’à la pause ou la fin de la tâche.

## V48 — 2026-12-17 — HK
**Tâches à programmer**
- Karim ou Parents indiquent la date limite. Youssef choisit ensuite son créneau.
- Les demandes sans créneau restent visibles dans À programmer.

## V47 — 2026-12-17 — HK
**Mes tâches et mes priorités**
- Trois priorités sur l’accueil, tâches classées par échéance et onglet Terminées.
- Commentaire obligatoire à la validation et motif en cas de blocage. Les informations préremplies restent à confirmer.
- Agenda et tâches : choix du demandeur (Youssef, Karim ou Parents) et date limite obligatoire.

## V46 — 2026-12-17 — HK
**Centre de notifications**
- Cloche, compteur et historique sur 30 jours pour les données du compte connecté.
- Préférences et lectures conservées sur cet appareil. Rappels facultatifs dans les navigateurs compatibles avec la page active.

## V45 — 2026-12-17 — HK
**Agenda de la semaine**
- Ouverture sur la semaine en cours et les activités restantes du jour.
- Deux vues, Semaine et Mois. Les tâches en retard sont regroupées dans une rubrique repliable.

## V44 — 2026-12-16 — HK
**Origine des versions**
- Identification de l’origine des modifications : HK ou Youssef, dans l’historique des versions.

## V43 — 2026-12-16 — HK
**Accueil compact et intelligence artificielle**
- Intelligence artificielle en première priorité : accès direct aux 12 apprentissages existants.
- Citation coranique quotidienne en français et référence.
- Trois raccourcis compacts : aujourd’hui, retards et documents manquants, avec fenêtres et accès direct.
- Prochaine échéance et rubriques existantes conservées.

## V42 — 2026-12-15 — HK
**Documents officiels APS**
- Tâche prioritaire dans l’agenda du 16 décembre : récupérer le calendrier officiel, le planning des cours, les modalités d’examen et les supports manquants.
- La tâche peut être modifiée, terminée ou supprimée sans réapparition automatique.

## V41 — 2026-12-15 — HK
**Agenda compact et supports pédagogiques**
- Calendrier et liste des événements plus compacts, filtres par catégorie.
- Progression et séances existantes visibles dans le planning de réussite.
- Indication de disponibilité des cours, recherche de créneaux alternatifs et correction des libellés APS.

## V40 — 2026-12-15 — HK
**Calendrier et planning de réussite**
- Calendrier mensuel limité aux semaines nécessaires.
- Propositions de révision adaptées aux échéances et aux créneaux libres.
- Ajout volontaire des séances à l’agenda, suivi terminé et modification individuelle.

## V39 — 2026-12-15 — HK
**Nouveautés et historique**
- Nouveau menu Nouveautés et historique dans Plus.
- Accès à l’historique depuis le numéro de version.
- Versions dépliables, classées de la plus récente à la plus ancienne.

## V38 — 2026-12-15 — HK
**Agenda et collaboration**
- Listes chronologiques des événements par jour, semaine et mois.
- Règles communes de collaboration et validation des prototypes.

## V37 — 2026-12-15 — Youssef
**Calendrier officiel**
- Ajout du calendrier officiel APS groupe A et des dates de résultats.
- Échéances des travaux et examens.
- Correction du numéro affiché dans l’application.

## V36 — 2026-12-15 — HK
**Accueil et parcours IA**
- Accueil IA plus compact et rappels conditionnels.
- Accès au parcours IA depuis l’accueil.
- Actualisation automatique de l’application.

