# Repair Café — Installation locale

Repair Café met en relation les personnes qui souhaitent faire réparer un objet et les réparateurs qui proposent leur aide. Express sert les pages HTML et l’API depuis la même adresse. Les demandes, les propositions, les créneaux et les interventions sont conservés dans MySQL.

## Premier lancement sous Windows

Installer Git, Node.js 24 avec npm et MySQL 8.4 ou une version compatible avec le schéma. Exécuter les commandes dans PowerShell.

```powershell
git clone https://github.com/Iinkcode/repair-cafe.git
Set-Location repair-cafe
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

### Base MySQL

Dans MySQL Workbench, ouvrir les scripts en UTF-8 et les exécuter dans cet ordre sur une installation neuve.

1. `database/01_schema.sql` crée la base repair_cafe et ses tables.
2. `database/02_seed.sql` charge le jeu de démonstration. Exécuter une seule fois dans une base vide.
3. `database/03_views.sql` installe les vues du tableau de bord.
4. `database/04_tests.sql` vérifie les données initiales.

Utiliser un compte local dédié au site. Pour un nouveau compte, remplacer le mot de passe ci-dessous avant exécution avec un compte MySQL administrateur.

```sql
CREATE USER 'repair_app'@'localhost' IDENTIFIED BY 'REMPLACER_PAR_UN_SECRET_LOCAL';
GRANT SELECT, INSERT, UPDATE, DELETE ON repair_cafe.* TO 'repair_app'@'localhost';
SELECT @@datadir, @@ssl_ca;
```

### Configuration

Conserver le fichier .env à la racine du projet et hors de Git. Renseigner les valeurs de .env.example.

| Variable | Valeur locale |
| --- | --- |
| PORT | 3000 |
| DB_HOST | localhost |
| DB_PORT | 3306 |
| DB_NAME | repair_cafe |
| DB_USER | repair_app |
| DB_PASSWORD | Mot de passe local du compte MySQL |
| SESSION_SECRET | Valeur aléatoire générée une fois |
| DB_SSL_CA | Chemin absolu lisible du certificat public de l’autorité MySQL, par exemple C:/certs/ca.pem |

Pour produire la valeur de SESSION_SECRET, exécuter la commande suivante puis copier le résultat dans le fichier local.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Si le certificat indiqué par @@ssl_ca est relatif, le chercher dans @@datadir. En cas de refus de lecture, placer une copie du seul certificat public ca.pem dans un dossier accessible au compte Windows qui lance Node. Laisser la vérification TLS active.

## Démarrage quotidien

Depuis la racine du dépôt, vérifier que MySQL est démarré puis lancer le serveur.

```powershell
Get-Service -Name "*mysql*"
npm.cmd run dev
```

Ouvrir [Repair Café](http://localhost:3000) avec localhost pour respecter le contrôle d’origine. La route [health](http://localhost:3000/api/health) vérifie la réponse du serveur. Les sessions sont stockées en mémoire en développement. Après un redémarrage, se reconnecter.

## Vérification

Dans un second terminal à la racine du projet, exécuter les tests locaux puis la vérification HTTP en lecture seule.

```powershell
node --test tests/beneficiaire-j5.test.js
node --env-file=.env tests/verification-locale-j5.cjs
```

Ces deux vérifications fonctionnent quel que soit le nombre de demandes. Le fichier `tests/marketplace.test.js` suppose en revanche que la base contient encore les 14 demandes ouvertes du jeu initial. Utiliser une base de test séparée pour reproduire ce scénario.

Voir aussi [les contrats de l’API](interfaces.md), [les règles métier](business-rules.md) et [le scénario de démonstration](demonstration.md).
