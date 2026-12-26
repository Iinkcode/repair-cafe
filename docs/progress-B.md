# Repair Café — Progression Étudiant B

## Jour 1 — Terminé

- Création du schéma relationnel : 10 tables.
- Insertion de 148 lignes de démonstration.
- Validation des cinq tests de cohérence SQL.
- Configuration du pool MySQL et de la connexion TLS.
- Validation du serveur Express.
- Pull Requests #3 et #4 fusionnées.

## Jour 2

### B2.1 — Inscription : terminé

- Validation des informations utilisateur.
- Hachage bcrypt des mots de passe.
- Création transactionnelle des comptes.
- Gestion des doublons.
- Cinq tests validés.

### B2.2 — Authentification : terminé

- Connexion et déconnexion.
- Gestion des sessions express-session.
- Middleware requireAuth et requireRole.
- Régénération de session.
- Contrôle des origines et du cache HTTP.
- Tests fonctionnels validés.

Commit : 2410718.

### B2.3 — Profils et compétences : terminé

- Consultation et modification du profil.
- Consultation publique des réparateurs.
- Gestion des compétences personnelles.
- Contrôle des autorisations.
- 17 tests Postman validés.

Commit : 5b709fa.

### B2.4 — Documentation

- Collection Postman de 11 requêtes importée.
- Préparation des vues SQL pour le tableau de bord.
- Documentation de la progression.

## État technique

- Branche : feature/auth-backend.
- Aucune modification des tables existantes.
- Sessions en mémoire pour le développement local.
- Protection CSRF partielle.
- Protection par authentification et autorisation selon le rôle.

## Prochaine étape

Gestion des propositions, des disponibilités et des rendez-vous.
## Jour 3 — Fonctionnalités métier

### Travail réalisé

- B3.1 : Gestion des propositions.
- B3.2 : Gestion des disponibilités.
- B3.3 : Gestion des rendez-vous.
- B3.4 : Dashboard réparateur connecté à MySQL.
- B3.5 : Gestion des comptes rendus et historique.

### Tests réalisés

- Création et acceptation des propositions.
- Création et consultation des créneaux.
- Refus des chevauchements : HTTP 409.
- Réservation d'un rendez-vous : HTTP 201.
- Refus des doubles réservations : HTTP 409.
- Confirmation et consultation des rendez-vous.
- Affichage du dashboard dans le navigateur.

### Commits

- 4f33251 : Propositions et disponibilités.
- 8a1430f : Rendez-vous.
- 6b0f154 : Dashboard réparateur.
- 7c42a73 : Comptes rendus et historique.

### Travail restant

- Tests des comptes rendus.
- Tests complémentaires des règles métier.
- Interfaces secondaires du réparateur.
- Collection et environnement Postman complets.
- Intégration avec les interfaces de l'étudiant A.
- Harmonisation graphique finale.
## Jour 4 — Interfaces du réparateur

### Fonctionnalités réalisées

- B4.1 : Gestion des compétences.
- B4.2 : Gestion des propositions.
- B4.3 : Gestion des disponibilités.
- B4.4 : Gestion des rendez-vous et comptes rendus.
- Consultation de l'historique des interventions.
- Intégration du thème noir et rouge.

### Validation

- Ajout et retrait des compétences.
- Consultation des propositions.
- Création et suppression des créneaux.
- Validation des dates des créneaux.
- Affichage des rendez-vous.
- Affichage du formulaire de compte rendu.

### Commits

- 4519095 : Interface des compétences.
- 3772b09 : Interface des propositions.
- 4e523e1 : Interface des disponibilités.
- 94a4d13 : Interfaces des rendez-vous et rapports.

### Synchronisation

- PR 10 de l'étudiant A intégrée sans conflit.
- Séparation des interfaces bénéficiaire et réparateur.

### Travail restant

- Validation complète de la soumission des propositions.
- Tests de confirmation et de refus depuis l'interface.
- Enregistrement et consultation des comptes rendus.
- Tests d'intégration complets.
- Collection et environnement Postman.
- Documentation finale et démonstration.

## Jour 5 — Validation et finalisation

### B5.1 — Validation manuelle

- [x] Parcours réparateur et bénéficiaire.
- [x] Réservation et confirmation.
- [x] Compte rendu A_REVOIR.
- [x] Nouvelle intervention.
- [x] Compte rendu REPARE.
- [x] Clôture de la demande.
- [x] Conservation de l'historique.

### B5.2 — Validation automatisée

- [x] Collection Postman complète.
- [x] Environnement Postman local.
- [x] Exécution de 94 tests.
- [x] 94 tests réussis, aucun échec.
- [x] Export et versionnement de la collection.

### B5.3 — Modélisation

- [x] Modèle conceptuel de données.
- [x] Modèle logique de données.
- [x] Documentation des contraintes.
- [x] Architecture technique.

### B5.4 — Finalisation

- [x] Rapport de validation.
- [x] Synchronisation avec les modifications de A.
- [x] Documentation du travail de B.

Bilan : les fonctionnalités attribuées à B sont
implémentées et les scénarios testés sont validés.
