# Suivi du projet — Wiam Khalfi

## Jour 1 — Base de données et serveur

- Création des 10 tables MySQL, insertion des données de démonstration et vérification de leur cohérence.
- Configuration du serveur Express et du pool de connexions MySQL avec TLS.

Ces deux parties correspondent aux PR #3 et #4.

## Jour 2 — Comptes et compétences

- Inscription, hachage des mots de passe avec bcrypt et gestion des sessions.
- Contrôle des accès selon le rôle et modification du profil.
- Consultation des profils publics et gestion des compétences des réparateurs.
- Création des deux vues SQL et première collection Postman de 11 requêtes.

Les sessions sont stockées en mémoire pour le développement local. Le contrôle de l’origine des requêtes couvre une partie des risques CSRF.

## Jour 3 — Propositions et rendez-vous

Les routes permettent au réparateur de proposer son aide, de gérer ses créneaux et de répondre aux réservations. Les transactions et les contraintes d’unicité empêchent de réserver deux fois le même créneau actif.

Le compte rendu détermine la suite de la demande. Si le résultat est « À revoir », la proposition acceptée reste valable pour une nouvelle intervention.

## Jour 4 — Espace réparateur

- Compétences (`4519095`) et propositions (`3772b09`).
- Disponibilités (`4e523e1`) et rendez-vous avec comptes rendus (`94a4d13`).
- Intégration du formulaire de proposition avec le détail d’une demande sur l’accueil.

## Jour 5 — Validation

Le scénario à deux interventions a permis de vérifier la conservation du premier diagnostic après la clôture de la demande. Les 94 tests de la collection finale ont réussi lors de la validation locale du 26 décembre 2026.

Voir le [rapport de validation](validation.md) et les [modèles de données](modelisation.md).
