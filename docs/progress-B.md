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