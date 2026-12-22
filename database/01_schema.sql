CREATE DATABASE IF NOT EXISTS repair_cafe
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE repair_cafe;

CREATE TABLE IF NOT EXISTS utilisateur (
    id_utilisateur INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(80) NOT NULL,
    prenom VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS beneficiaire (
    id_utilisateur INT UNSIGNED PRIMARY KEY,
    FOREIGN KEY (id_utilisateur)
        REFERENCES utilisateur(id_utilisateur)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reparateur (
    id_utilisateur INT UNSIGNED PRIMARY KEY,
    biographie TEXT,
    experience INT UNSIGNED,
    ville VARCHAR(100),
    FOREIGN KEY (id_utilisateur)
        REFERENCES utilisateur(id_utilisateur)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS competence (
    id_competence INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    libelle VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS posseder (
    id_reparateur INT UNSIGNED,
    id_competence INT UNSIGNED,
    PRIMARY KEY (id_reparateur,id_competence),
    FOREIGN KEY (id_reparateur)
        REFERENCES reparateur(id_utilisateur),
    FOREIGN KEY (id_competence)
        REFERENCES competence(id_competence)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS demande (
    id_demande INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(160) NOT NULL,
    nom_objet VARCHAR(100) NOT NULL,
    description_panne TEXT NOT NULL,
    ville VARCHAR(100) NOT NULL,
    urgence ENUM('FAIBLE','NORMALE','URGENTE')
        NOT NULL DEFAULT 'NORMALE',
    date_publication DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('OUVERTE','ATTRIBUEE','EN_COURS','CLOTUREE','ANNULEE')
        NOT NULL DEFAULT 'OUVERTE',
    id_beneficiaire INT UNSIGNED NOT NULL,
    id_competence INT UNSIGNED NOT NULL,
    FOREIGN KEY (id_beneficiaire)
        REFERENCES beneficiaire(id_utilisateur),
    FOREIGN KEY (id_competence)
        REFERENCES competence(id_competence),
    INDEX idx_demande_recherche (statut,ville,id_competence),
    INDEX idx_demande_date (date_publication)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS proposition (
    id_proposition INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    message TEXT NOT NULL,
    date_proposition DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('EN_ATTENTE','ACCEPTEE','REFUSEE','RETIREE')
        NOT NULL DEFAULT 'EN_ATTENTE',
    id_reparateur INT UNSIGNED NOT NULL,
    id_demande INT UNSIGNED NOT NULL,
    demande_acceptee INT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN statut='ACCEPTEE' THEN id_demande ELSE NULL END
    ) STORED,
    FOREIGN KEY (id_reparateur)
        REFERENCES reparateur(id_utilisateur),
    FOREIGN KEY (id_demande)
        REFERENCES demande(id_demande),
    UNIQUE (id_reparateur,id_demande),
    UNIQUE (demande_acceptee)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS creneau (
    id_creneau INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date_debut DATETIME NOT NULL,
    date_fin DATETIME NOT NULL,
    id_reparateur INT UNSIGNED NOT NULL,
    FOREIGN KEY (id_reparateur)
        REFERENCES reparateur(id_utilisateur),
    CHECK (date_fin > date_debut),
    INDEX idx_creneau_dates (id_reparateur,date_debut,date_fin)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rendez_vous (
    id_rdv INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date_reservation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('EN_ATTENTE','CONFIRME','REFUSE','ANNULE','TERMINE')
        NOT NULL DEFAULT 'EN_ATTENTE',
    id_proposition INT UNSIGNED NOT NULL,
    id_creneau INT UNSIGNED NOT NULL,
    creneau_actif INT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN statut IN ('EN_ATTENTE','CONFIRME')
        THEN id_creneau ELSE NULL END
    ) STORED,
    proposition_active INT UNSIGNED GENERATED ALWAYS AS (
        CASE WHEN statut IN ('EN_ATTENTE','CONFIRME')
        THEN id_proposition ELSE NULL END
    ) STORED,
    FOREIGN KEY (id_proposition)
        REFERENCES proposition(id_proposition),
    FOREIGN KEY (id_creneau)
        REFERENCES creneau(id_creneau),
    UNIQUE (creneau_actif),
    UNIQUE (proposition_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS compte_rendu (
    id_compte_rendu INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    diagnostic TEXT NOT NULL,
    resultat ENUM('REPARE','A_REVOIR','IRREPARABLE') NOT NULL,
    date_redaction DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_rdv INT UNSIGNED NOT NULL UNIQUE,
    FOREIGN KEY (id_rdv)
        REFERENCES rendez_vous(id_rdv)
) ENGINE=InnoDB;