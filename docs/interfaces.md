# Repair Café — Contrat des interfaces

**Version 0.1 proposée pour la session A1.2.** Ce document décrit les échanges prévus entre le navigateur et Express. Il ne garantit pas que les routes soient déjà disponibles. A gère les six routes des demandes. B gère les autres modules et le raccordement dans Express.

## Décisions à valider ensemble

Les chemins, les méthodes, les deux rôles, les statuts, la session et la réponse de la place de marché viennent du cahier des charges. Les détails suivants sont proposés pour permettre le développement en parallèle.

| Sujet | Convention proposée |
| --- | --- |
| Inscription | Après la création, le navigateur ouvre la page de connexion. Seul le login ouvre une session. |
| Session anonyme | GET /api/auth/me répond 200 avec `{"utilisateur":null}` dans data. Une route protégée répond 401. |
| Dates | L’API échange des dates ISO 8601 en UTC. L’interface les affiche dans le fuseau Africa/Casablanca. Les filtres par jour utilisent le jour civil au Maroc. |
| Profil | L’expérience est un nombre entier d’années. Le téléphone est une chaîne pour préserver le zéro initial. |
| Demandes | Seule une demande OUVERTE peut être modifiée ou annulée. Bloquer le changement de compétence si des propositions sont en attente. |
| Compteur | Compter les propositions EN_ATTENTE ou ACCEPTEE. |
| Pagination | Les listes autres que la place de marché ne sont pas paginées dans la première version. |
| Illustrations | Le navigateur choisit une illustration par compétence. Aucun envoi de photo ni colonne supplémentaire. |

Les autres détails de champs et de réponses ci-dessous servent de proposition commune. Si un module est déjà codé différemment, convenir du format avec son responsable avant de modifier son code ou cette référence.

## Conventions communes

Le navigateur utilise des chemins relatifs comme `/api/demandes`. Le serveur local est `http://localhost:3000`. Les corps sont envoyés en JSON avec le type `application/json`. La session passe par le cookie de même origine. Le serveur déduit l’identité de la session et contrôle le rôle, la propriété de chaque ressource et son état.

Réponse réussie de GET /api/health, seule route technique du démarrage initial.

```json
{"success":true,"message":"Serveur Repair Café opérationnel","data":{"status":"OK"}}
```

Exemple de refus pour une personne connectée avec un autre rôle.

```json
{"success":false,"message":"Cette action est réservée au bénéficiaire de la demande.","data":null}
```

| Statut HTTP | Emploi |
| --- | --- |
| 200 | Lecture, modification, suppression ou connexion réussie |
| 201 | Ressource créée |
| 400 | Champs invalides ou paramètres incohérents |
| 401 | Connexion requise ou identifiants incorrects |
| 403 | Rôle ou propriétaire incorrect |
| 404 | Ressource introuvable |
| 409 | Doublon, créneau indisponible ou changement d’état impossible |
| 500 | Erreur interne avec message public générique |

Dans les tableaux, la dernière colonne décrit uniquement le contenu de `data`. Les clés extérieures sont toujours `success`, `message` et `data`. Le signe `?` indique un champ facultatif. Les crochets désignent une liste, vide si aucun résultat. Le tiret indique l’absence de corps. Les identifiants sont des entiers positifs. Dans une URL, remplacer `:id` par l’identifiant de la ressource indiquée.

## 1. Authentification et profils

| Méthode et chemin | Accès | Corps JSON | data en cas de succès |
| --- | --- | --- | --- |
| POST /api/auth/register | Public | nom, prenom, email, mot_de_passe, telephone?, role | {utilisateur: Utilisateur} |
| POST /api/auth/login | Public | email, mot_de_passe | {utilisateur: Utilisateur} |
| POST /api/auth/logout | Connecté | — | {} |
| GET /api/auth/me | Public | — | {utilisateur: Utilisateur ou null} |
| GET /api/utilisateurs/me | Connecté | — | {utilisateur: Profil} |
| PUT /api/utilisateurs/me | Connecté | nom, prenom, email, telephone et, pour un réparateur, biographie, experience, ville | {utilisateur: Profil} |
| GET /api/utilisateurs/reparateurs/:id | Public | — | {reparateur: ReparateurPublic} |

**Utilisateur** correspond à la valeur de `req.session.utilisateur` après connexion.

```json
{
  "id_utilisateur": 1,
  "nom": "Alami",
  "prenom": "Ahmed",
  "email": "ahmed@example.com",
  "role": "REPARATEUR"
}
```

- **Profil** reprend Utilisateur et ajoute telephone, date_inscription. Pour un réparateur, ajouter biographie, experience et ville. Les valeurs de profil encore inconnues valent null.
- **ReparateurPublic** contient id_utilisateur, nom, prenom, biographie, experience, ville, competences (liste de Competence). Les coordonnées privées restent hors de cette réponse.
- **Rôle** vaut BENEFICIAIRE ou REPARATEUR. Créer le compte et exactement un sous-type dans la même transaction. L’email est unique. Le serveur utilise bcrypt et ne renvoie jamais le mot de passe ni son empreinte. Le rôle ne se modifie pas via le profil.
- Mettre à jour les valeurs de session si les informations du profil changent.

## 2. Demandes

| Méthode et chemin | Accès | Corps JSON | data en cas de succès |
| --- | --- | --- | --- |
| GET /api/demandes | Public | — | {demandes: [Demande], total, page, limit} |
| GET /api/demandes/mes-demandes | Bénéficiaire | — | {demandes: [Demande]} |
| GET /api/demandes/:id | Public si ouverte, sinon propriétaire ou réparateur associé autorisé | — | {demande: Demande} |
| POST /api/demandes | Bénéficiaire | SaisieDemande | {demande: Demande} |
| PUT /api/demandes/:id | Propriétaire | SaisieDemande | {demande: Demande} |
| PATCH /api/demandes/:id/annuler | Propriétaire | — | {demande: Demande} |

Déclarer /mes-demandes avant /:id dans Express. Le serveur fixe le propriétaire, la date de publication et le statut initial OUVERTE. La modification conserve le propriétaire et la date. Une demande annulée reste dans l’historique.

### Exemple de SaisieDemande

```json
{
  "titre": "Écran noir au démarrage",
  "nom_objet": "Ordinateur portable",
  "description_panne": "Le ventilateur démarre mais l’écran reste noir.",
  "ville": "Rabat",
  "urgence": "NORMALE",
  "id_competence": 1
}
```

### Recherche et pagination

Exemple de requête à partir d’une adresse locale.

```http
GET /api/demandes?recherche=ecran&ville=Rabat&urgence=NORMALE&tri=recent&page=1&limit=9
```

| Paramètre facultatif | Valeur et effet |
| --- | --- |
| recherche | Texte contenu dans le titre, le nom de l’objet ou la description |
| ville | Ville exacte après suppression des espaces en début et en fin |
| id_competence | Identifiant de la compétence choisie |
| urgence | FAIBLE, NORMALE ou URGENTE |
| date | Date exacte de publication au format AAAA-MM-JJ |
| mes_competences | true pour limiter aux compétences du réparateur connecté. false par défaut |
| tri | recent par défaut, ancien ou urgence. En cas d’égalité, départager par date puis id_demande |
| page | Entier à partir de 1, valeur initiale 1 |
| limit | Entier de 1 à 50, valeur initiale 9 |

Appliquer tous les critères ensemble aux seules demandes OUVERTES. Pour le tri urgence, placer URGENTE avant NORMALE puis FAIBLE. Le champ total compte les résultats filtrés avant la pagination. Une nouvelle recherche repart de la page 1. Une page au-delà des résultats renvoie une liste vide.

### Exemple de réponse avec un objet Demande

```json
{
  "success": true,
  "message": "Demandes récupérées",
  "data": {
    "demandes": [
      {
        "id_demande": 12,
        "titre": "Écran noir au démarrage",
        "nom_objet": "Ordinateur portable",
        "description_panne": "Le ventilateur démarre mais l’écran reste noir.",
        "ville": "Rabat",
        "urgence": "NORMALE",
        "id_competence": 1,
        "competence": "Informatique",
        "date_publication": "2026-12-22T10:00:00Z",
        "statut": "OUVERTE",
        "nombre_propositions": 3
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 9
  }
}
```

## 3. Compétences et propositions

| Méthode et chemin | Accès | Corps JSON | data en cas de succès |
| --- | --- | --- | --- |
| GET /api/competences | Public | — | {competences: [Competence]} |
| GET /api/competences/mes-competences | Réparateur | — | {competences: [Competence]} |
| POST /api/competences | Réparateur | id_competence | {competence: Competence} |
| DELETE /api/competences/:id | Réparateur | — | {id_competence} |
| GET /api/propositions/mes-propositions | Réparateur | — | {propositions: [Proposition]} |
| GET /api/propositions/demande/:id | Propriétaire de la demande | — | {propositions: [Proposition]} |
| POST /api/propositions | Réparateur qualifié | id_demande, message | {proposition: Proposition} |
| PATCH /api/propositions/:id/accepter | Propriétaire de la demande | — | {proposition: Proposition} |
| PATCH /api/propositions/:id/refuser | Propriétaire de la demande | — | {proposition: Proposition} |
| PATCH /api/propositions/:id/retirer | Auteur de la proposition | — | {proposition: Proposition} |

- **Competence** contient id_competence, libelle, description. Ajouter ou retirer une compétence agit sur le lien posseder du réparateur connecté. Le catalogue reste partagé.
- **Proposition** contient id_proposition, id_demande, titre, id_reparateur, nom, prenom, message, date_proposition, statut. Le nom et le prénom sont ceux du réparateur. Le titre est celui de la demande.
- Une proposition par couple réparateur et demande. La demande doit être OUVERTE. Seule une proposition EN_ATTENTE peut devenir ACCEPTEE, REFUSEE ou RETIREE.
- Dans une même transaction, accepter une seule proposition, refuser les autres propositions en attente et passer la demande à ATTRIBUEE. Le navigateur recharge les propositions après l’acceptation.

## 4. Disponibilités et rendez-vous

| Méthode et chemin | Accès | Corps JSON | data en cas de succès |
| --- | --- | --- | --- |
| GET /api/creneaux | Connecté, paramètre obligatoire ?id_reparateur=… | — | {creneaux: [Creneau]} |
| GET /api/creneaux/mes-creneaux | Réparateur | — | {creneaux: [Creneau]} |
| POST /api/creneaux | Réparateur | date_debut, date_fin | {creneau: Creneau} |
| DELETE /api/creneaux/:id | Propriétaire du créneau | — | {id_creneau} |
| GET /api/rendez-vous | Participants | — | {rendez_vous: [RendezVous]} |
| POST /api/rendez-vous | Propriétaire de la demande | id_proposition, id_creneau | {rendez_vous: RendezVous} |
| PATCH /api/rendez-vous/:id/confirmer | Réparateur concerné | — | {rendez_vous: RendezVous} |
| PATCH /api/rendez-vous/:id/refuser | Réparateur concerné | — | {rendez_vous: RendezVous} |
| PATCH /api/rendez-vous/:id/annuler | Bénéficiaire concerné | — | {rendez_vous: RendezVous} |

- **Creneau** contient id_creneau, id_reparateur, date_debut, date_fin et disponible (booléen). GET /api/creneaux renvoie les créneaux futurs libres du réparateur choisi. Le début précède la fin. Deux créneaux adjacents sont autorisés. Refuser les chevauchements et la suppression de créneaux liés à l’historique.
- **RendezVous** contient id_rdv, id_proposition, id_creneau, id_demande, titre, date_reservation, date_debut, date_fin, statut, beneficiaire et reparateur. Chacun des deux participants contient id_utilisateur, nom et prenom. La liste est limitée aux rendez-vous de la personne connectée.
- Accepter uniquement une proposition ACCEPTEE liée au même réparateur que le créneau. Vérifier à la réservation qu’il reste libre. Empêcher deux réservations actives pour la même demande ou le même créneau, même en cas de requêtes simultanées.
- Un rendez-vous actif est EN_ATTENTE ou CONFIRME. La création le met EN_ATTENTE. La confirmation passe la demande à EN_COURS. Le refus ou l’annulation libère le créneau et remet la demande à ATTRIBUEE en conservant la proposition acceptée et le rendez-vous passé.

## 5. Comptes rendus et historique

| Méthode et chemin | Accès | Corps JSON | data en cas de succès |
| --- | --- | --- | --- |
| POST /api/rapports | Réparateur concerné | id_rdv, diagnostic, resultat | {rapport: Rapport} |
| GET /api/rapports/rendez-vous/:id | Participant au rendez-vous | — | {rapport: Rapport} |
| GET /api/rapports/historique | Connecté | — | {historique: [Intervention]} |

- **Rapport** contient id_compte_rendu, id_rdv, diagnostic, resultat, date_redaction.
- **Intervention** contient rendez_vous (RendezVous) et rapport (Rapport). Trier par date de rédaction décroissante et limiter aux interventions de l’utilisateur connecté.
- Un seul rapport par rendez-vous CONFIRME. Dans une transaction, rédiger le rapport, passer le rendez-vous à TERMINE et appliquer le résultat. REPARE ou IRREPARABLE passe la demande à CLOTUREE. A_REVOIR la ramène à ATTRIBUEE afin de réserver une autre intervention avec la proposition acceptée.

## Vérifications à faire en binôme

1. Tester la navigation sans connexion, puis la connexion pour chaque rôle.
2. Publier une demande à Rabat et la retrouver avec plusieurs filtres. Vérifier aussi le cas sans résultat.
3. Soumettre deux propositions distinctes, en accepter une et vérifier la disparition de la demande du catalogue.
4. Réserver un créneau et vérifier qu’une seconde réservation active est refusée. Annuler puis vérifier que le créneau redevient disponible.
5. Confirmer une intervention, rédiger un rapport A_REVOIR puis réserver un autre créneau. Vérifier que les deux rendez-vous restent visibles et que REPARE clôt la demande.

## Intégration A2.3 et A2.4 — lecture des demandes

Le routeur demandes est prévu sous `/api/demandes`. A fournit le contrôleur et les routes. Une seule ligne dans server.js raccorde le routeur, à coordonner avec B. Les écritures seront ajoutées au jour 3.

- `GET /api/demandes` retourne uniquement les demandes ouvertes. Le serveur applique les filtres à la liste et au total avant de découper les pages. Le filtre ville attend le nom complet. Les suggestions de villes proviennent des pages déjà consultées.
- `GET /api/demandes/mes-demandes` retourne tous les statuts du bénéficiaire connecté. Le middleware de B vérifie le rôle.
- `GET /api/demandes/:id` accepte les demandes ouvertes, celles du bénéficiaire propriétaire et celles attribuées au réparateur dont la proposition a été acceptée. Une demande inaccessible ou absente donne une réponse 404.
- La recherche porte sur le titre, le nom de l’objet et la description. Le tri est limité aux trois valeurs du contrat. Les heures de début et de fin de journée au Maroc sont converties en UTC pour la comparaison avec les dates MySQL.

### Contrôle local avant le jour 3

Lancer `npm.cmd run dev` puis, dans un autre terminal à la racine du projet, `node --test tests/marketplace.test.js`. Les cinq tests sont en lecture seule et supposent les demandes et propositions initiales de 02_seed.sql. Les comptes supplémentaires créés à l’inscription ne changent pas ces résultats. Si les demandes ont évolué, ajuster les résultats attendus sans réimporter le jeu de données.

La démonstration peut partir des 14 demandes ouvertes. Choisir Rabat et l’urgence Urgente donne quatre demandes. Rechercher ensuite « ecran » donne une demande et deux propositions. Réinitialiser puis passer à la deuxième page donne cinq demandes.
## Dashboard réparateur

GET /api/reparateurs/dashboard

- Accès : REPARATEUR connecté.
- Body : aucun.
- Réponse : data.dashboard.
- Champs : id_reparateur, nom, prenom,
  nombre_competences, propositions_en_attente,
  propositions_acceptees, rendez_vous_actifs,
  interventions_terminees.
- Statuts HTTP : 200, 401, 403, 404, 500.