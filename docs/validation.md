
# Rapport de validation — Repair Café

## Environnement de test

- Date : 26 décembre 2026
- Serveur : Node.js / Express
- Base de données : MySQL
- URL : http://localhost:3000
- Outil de validation : Postman

## 1. Validation manuelle

Les parcours suivants ont été testés avec les comptes
fictifs de Sara Alami et Youssef Bennani :

- Authentification des utilisateurs.
- Gestion des compétences du réparateur.
- Gestion des propositions.
- Création et suppression des créneaux.
- Réservation des rendez-vous.
- Confirmation des rendez-vous.
- Création des comptes rendus.
- Consultation de l'historique des interventions.

### Scénario de réparation en plusieurs interventions

Demande : Réparation ordinateur (ID 26).
Proposition acceptée : ID 21.

| Intervention | Rendez-vous | Résultat | État de la demande |
|---|---|---|---|
| Première | 11 | A_REVOIR | ATTRIBUEE |
| Deuxième | 12 | REPARE | CLOTUREE |

Les deux rendez-vous terminés et leurs comptes rendus
restent accessibles dans l'historique.

## 2. Validation automatisée avec Postman

La collection complète contient 94 requêtes de validation
exécutées dans un ordre défini.

### Résultats

| Indicateur | Valeur |
|---|---|
| Tests exécutés | 94 |
| Tests réussis | 94 |
| Tests échoués | 0 |
| Erreurs d'exécution | 0 |
| Taux de réussite | 100 % |
| Durée totale | 25,702 secondes |
| Temps de réponse moyen | 175 ms |
| Nombre d'itérations | 1 |

### Domaines couverts

- Authentification et sessions.
- Contrôle des rôles.
- Profils utilisateurs.
- Compétences.
- Demandes de réparation.
- Propositions.
- Disponibilités.
- Rendez-vous.
- Comptes rendus.
- Historique.
- Indicateurs métier.

## 3. Reproduction des tests

Importer dans Postman les fichiers suivants :

- postman/RepairCafe.postman_collection.json
- postman/RepairCafe.postman_environment.json

Sélectionner l'environnement Repair Café — Local.

Démarrer MySQL et le serveur Express.

Exécuter la collection dans son ordre initial,
avec une seule itération et les cookies activés.

Attention : la collection crée des données fictives.
Elle doit être exécutée sur une base de développement.

## 4. Limites de la validation

Les tests valident les scénarios fonctionnels et les
contrats HTTP couverts par la collection.

Ils ne constituent pas un test exhaustif de performance,
de concurrence ou de sécurité.

## Conclusion

La validation locale confirme le bon fonctionnement
des scénarios testés, depuis l'authentification jusqu'à
la clôture d'une demande et la conservation de son historique.
