# Suivi du projet — Amine Mahji

## Jour 1 — Accueil

J’ai préparé la structure du dépôt, la navigation et la liste des demandes. Les premières annonces étaient fictives pour pouvoir travailler sur les filtres et la pagination pendant la création de la base.

## Jour 2 — Connexion et recherche

J’ai relié les formulaires d’inscription et de connexion aux routes d’authentification. Le menu dépend du rôle renvoyé par `GET /api/auth/me`.

Pour la recherche, le serveur applique les mêmes filtres au comptage et à la sélection des demandes. On garde ainsi le bon nombre de pages quand on combine la ville, la catégorie et l’urgence.

## Jour 3 — Gestion des demandes

J’ai ajouté le profil, le tableau de bord et les formulaires de création et de modification. Le serveur vérifie que la demande appartient au bénéficiaire connecté. Dès qu’une proposition est en attente, on ne peut plus changer la catégorie de la demande.

## Jour 4 — Réservation

J’ai intégré la consultation des profils des réparateurs, le choix d’une proposition et la réservation. Le bouton « Proposer mon aide » transmet l’identifiant de la demande au formulaire du réparateur.

Après une annulation ou un compte rendu « À revoir », le bénéficiaire peut choisir un autre créneau avec le même réparateur.

## Jour 5 — Vérifications

J’ai adapté l’affichage aux petits écrans et ajouté les propositions en attente et le prochain rendez-vous au tableau de bord. Les tests couvrent notamment le cas où l’agenda est indisponible alors que les propositions restent consultables.

Les commandes de vérification figurent dans le [guide d’installation](installation.md).
