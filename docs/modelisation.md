
# Modélisation et architecture — Repair Café

## 1. Modèle conceptuel de données (MCD)

```mermaid
erDiagram
    UTILISATEUR ||--o| BENEFICIAIRE : specialise
    UTILISATEUR ||--o| REPARATEUR : specialise
    BENEFICIAIRE ||--o{ DEMANDE : publie
    COMPETENCE ||--o{ DEMANDE : categorise
    REPARATEUR }o--o{ COMPETENCE : possede
    REPARATEUR ||--o{ PROPOSITION : soumet
    DEMANDE ||--o{ PROPOSITION : recoit
    REPARATEUR ||--o{ CRENEAU : definit
    PROPOSITION ||--o{ RENDEZ_VOUS : permet
    CRENEAU ||--o{ RENDEZ_VOUS : accueille
    RENDEZ_VOUS ||--o| COMPTE_RENDU : documente
```

### Règles de gestion

- Un utilisateur possède un seul rôle métier dans l'application.
- Un bénéficiaire peut publier plusieurs demandes.
- Chaque demande appartient à une compétence.
- Un réparateur peut posséder plusieurs compétences.
- Un réparateur peut soumettre une seule proposition par demande.
- Une demande ne peut avoir qu'une seule proposition acceptée.
- Une proposition acceptée peut donner lieu à plusieurs interventions successives.
- Une proposition ne peut avoir qu'un seul rendez-vous actif.
- Un créneau ne peut accueillir qu'un seul rendez-vous actif.
- Chaque rendez-vous peut posséder au maximum un compte rendu.

La spécialisation exclusive des utilisateurs est gérée par l'application.

## 2. Modèle logique de données (MLD)

Notation : PK = clé primaire, FK = clé étrangère.

```mermaid
erDiagram
    UTILISATEUR {
        int id_utilisateur PK
        varchar nom
        varchar prenom
        varchar email UK
        varchar mot_de_passe
        varchar telephone
        datetime date_inscription
    }

    BENEFICIAIRE {
        int id_utilisateur PK,FK
    }

    REPARATEUR {
        int id_utilisateur PK,FK
        text biographie
        int experience
        varchar ville
    }

    COMPETENCE {
        int id_competence PK
        varchar libelle UK
        text description
    }

    POSSEDER {
        int id_reparateur PK,FK
        int id_competence PK,FK
    }

    DEMANDE {
        int id_demande PK
        varchar titre
        varchar nom_objet
        text description_panne
        varchar ville
        enum urgence
        datetime date_publication
        enum statut
        int id_beneficiaire FK
        int id_competence FK
    }

    PROPOSITION {
        int id_proposition PK
        text message
        datetime date_proposition
        enum statut
        int id_reparateur FK
        int id_demande FK
        int demande_acceptee UK
    }

    CRENEAU {
        int id_creneau PK
        datetime date_debut
        datetime date_fin
        int id_reparateur FK
    }

    RENDEZ_VOUS {
        int id_rdv PK
        datetime date_reservation
        enum statut
        int id_proposition FK
        int id_creneau FK
        int creneau_actif UK
        int proposition_active UK
    }

    COMPTE_RENDU {
        int id_compte_rendu PK
        text diagnostic
        enum resultat
        datetime date_redaction
        int id_rdv FK,UK
    }

    UTILISATEUR ||--o| BENEFICIAIRE : specialise
    UTILISATEUR ||--o| REPARATEUR : specialise
    REPARATEUR ||--o{ POSSEDER : possede
    COMPETENCE ||--o{ POSSEDER : concerne
    BENEFICIAIRE ||--o{ DEMANDE : publie
    COMPETENCE ||--o{ DEMANDE : categorise
    DEMANDE ||--o{ PROPOSITION : recoit
    REPARATEUR ||--o{ PROPOSITION : soumet
    REPARATEUR ||--o{ CRENEAU : definit
    PROPOSITION ||--o{ RENDEZ_VOUS : permet
    CRENEAU ||--o{ RENDEZ_VOUS : accueille
    RENDEZ_VOUS ||--o| COMPTE_RENDU : documente
```

### Contraintes d'intégrité

- Unicité des adresses email.
- Unicité des libellés de compétences.
- Clé primaire composée dans la table posseder.
- Unicité du couple réparateur-demande dans proposition.
- Vérification de la cohérence des dates des créneaux.
- Unicité du compte rendu associé à un rendez-vous.

Les colonnes générées demande_acceptee, creneau_actif
et proposition_active permettent de garantir les contraintes
d'unicité conditionnelles dans MySQL.

## 3. Architecture technique

```mermaid
flowchart TD
    A["Navigateur : HTML / CSS / JavaScript"]
    B["Serveur Node.js et Express"]
    C["Routes API REST"]
    D["Middlewares : authentification et rôles"]
    E["Contrôleurs métier"]
    F["Pool MySQL : mysql2/promise"]
    G[("Base MySQL : repair_cafe")]
    H["Stockage des sessions en mémoire"]

    A <-->|HTTP et JSON| B
    B --> C
    B <--> H
    C --> D
    D --> E
    E <--> F
    F <-->|SQL et TLS| G
```

### Technologies utilisées

- HTML5, CSS3 et JavaScript.
- Node.js.
- Express.
- MySQL et InnoDB.
- mysql2/promise.
- bcrypt pour le hachage des mots de passe.
- express-session pour les sessions.
- dotenv pour la configuration.
- Postman pour la validation des API.
- Git et GitHub pour la gestion des versions.

## 4. Références internes

- Schéma SQL : database/01_schema.sql
- Données initiales : database/02_seed.sql
- Vues SQL : database/03_views.sql
- Tests SQL : database/04_tests.sql
- Règles métier : docs/business-rules.md
- Contrats API : docs/interfaces.md
