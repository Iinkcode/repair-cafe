# Repair Café

Projet de développement web réalisé en binôme à l’INPT par Amine Mahji et Wiam Khalfi.

Un bénéficiaire publie une demande pour un objet en panne. Les réparateurs peuvent proposer leur aide en fonction de leurs compétences. Le bénéficiaire choisit ensuite un réparateur et réserve un créneau. Si la réparation nécessite plusieurs visites, chaque compte rendu reste accessible dans l’historique.

Nous avons utilisé HTML, CSS et JavaScript pour l’interface, Node.js avec Express pour le serveur et MySQL pour la base de données.

## Lancer le site

Avec Node.js 24 et MySQL installés, ouvrir un terminal à la racine du projet et lancer `npm ci`.

Pour le premier démarrage, copier `.env.example` dans `.env`, compléter la configuration et exécuter les scripts SQL dans l’ordre indiqué dans le [guide d’installation](docs/installation.md).

Lancer `npm run dev` puis ouvrir [localhost:3000](http://localhost:3000).

Pour essayer les deux rôles en même temps, ouvrir le second compte dans une fenêtre privée.

[Modélisation de la base](docs/modelisation.md) · [API](docs/interfaces.md) · [Résultats des tests](docs/validation.md)
