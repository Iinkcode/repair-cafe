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