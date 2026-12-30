# Repair Café

Repair Café met en relation une personne qui souhaite faire réparer un objet et un réparateur de sa ville. Le site suit la réparation depuis la publication de la demande jusqu’au compte rendu de chaque visite.

## Les deux parcours

- **Bénéficiaire** — publier une demande, comparer les propositions, consulter les profils, choisir un créneau et retrouver les diagnostics.
- **Réparateur** — renseigner ses compétences et ses disponibilités, proposer son aide, confirmer un rendez-vous et rédiger un compte rendu.

Si une seconde intervention est nécessaire, le résultat « À revoir » permet de reprendre rendez-vous avec le même réparateur. Les deux visites restent visibles dans l’historique.

## Lancer le projet

Prérequis : Git, Node.js 24, npm et MySQL avec TLS. Les commandes suivantes utilisent PowerShell.

```powershell
git clone https://github.com/Iinkcode/repair-cafe.git
Set-Location repair-cafe
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Suivre le [guide d’installation](docs/installation.md) pour créer la base, importer les données de démonstration et renseigner le fichier local `.env`. Exécuter le script de données initiales une seule fois sur une base vide.

```powershell
npm.cmd run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Pour tester les deux rôles sur la même machine, ouvrir une fenêtre normale et une fenêtre privée. Les sessions sont stockées en mémoire et prennent fin au redémarrage du serveur.

## Vérifier le fonctionnement

Depuis un second terminal à la racine du dépôt, exécuter les tests du tableau de bord puis la vérification HTTP en lecture seule. La deuxième commande nécessite le serveur en cours d’exécution.

```powershell
node --test tests/beneficiaire-j5.test.js
node --env-file=.env tests/verification-locale-j5.cjs
```

Les tests de `tests/marketplace.test.js` supposent le jeu de données initial, dont 14 demandes ouvertes. Les exécuter avant de modifier ces données.

Pour le parcours complet, importer la [collection Postman de 94 requêtes](postman/RepairCafe.postman_collection.json) et son [environnement local](postman/RepairCafe.postman_environment.json). Cette collection crée des données. Utiliser une base de développement et respecter l’ordre décrit dans le [rapport de validation](docs/validation.md).

## Architecture et documentation

Express sert les pages HTML, CSS et JavaScript du dossier `public/`. Les routes de l’API transmettent les requêtes aux contrôleurs après les contrôles d’accès. Le serveur communique avec MySQL via `mysql2/promise`.

| Document | Contenu |
| --- | --- |
| [Modélisation](docs/modelisation.md) | MCD, MLD et architecture technique |
| [Règles métier](docs/business-rules.md) | Statuts des demandes, réservations et interventions |
| [Interfaces](docs/interfaces.md) | Routes, rôles et formats JSON |
| [Démonstration](docs/demonstration.md) | Parcours à reproduire avec deux comptes |
