const pool = require("../config/db");

const selectIntervention = `
    SELECT
        r.id_rdv,
        r.id_proposition,
        r.id_creneau,
        r.date_reservation,
        r.statut,
        d.id_demande,
        d.titre,
        c.date_debut,
        c.date_fin,
        b.id_utilisateur AS beneficiaire_id,
        b.nom AS beneficiaire_nom,
        b.prenom AS beneficiaire_prenom,
        u.id_utilisateur AS reparateur_id,
        u.nom AS reparateur_nom,
        u.prenom AS reparateur_prenom,
        cr.id_compte_rendu,
        cr.diagnostic,
        cr.resultat,
        cr.date_redaction
    FROM rendez_vous r
    JOIN proposition p ON p.id_proposition = r.id_proposition
    JOIN demande d ON d.id_demande = p.id_demande
    JOIN creneau c ON c.id_creneau = r.id_creneau
    JOIN utilisateur b ON b.id_utilisateur = d.id_beneficiaire
    JOIN utilisateur u ON u.id_utilisateur = p.id_reparateur
    LEFT JOIN compte_rendu cr ON cr.id_rdv = r.id_rdv
`;

function formatRapport(row) {
    return {
        id_compte_rendu: row.id_compte_rendu,
        id_rdv: row.id_rdv,
        diagnostic: row.diagnostic,
        resultat: row.resultat,
        date_redaction: row.date_redaction
    };
}

function formatIntervention(row) {
    return {
        rendez_vous: {
            id_rdv: row.id_rdv,
            id_proposition: row.id_proposition,
            id_creneau: row.id_creneau,
            id_demande: row.id_demande,
            titre: row.titre,
            date_reservation: row.date_reservation,
            date_debut: row.date_debut,
            date_fin: row.date_fin,
            statut: row.statut,

            beneficiaire: {
                id_utilisateur: row.beneficiaire_id,
                nom: row.beneficiaire_nom,
                prenom: row.beneficiaire_prenom
            },

            reparateur: {
                id_utilisateur: row.reparateur_id,
                nom: row.reparateur_nom,
                prenom: row.reparateur_prenom
            }
        },

        rapport: formatRapport(row)
    };
}

function erreur(status, message) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

function repondreErreur(res, error) {
    if (error.status) {
        return res.status(error.status).json({
            success: false,
            message: error.message,
            data: null
        });
    }

    if (["ER_DUP_ENTRY", "ER_LOCK_DEADLOCK",
         "ER_LOCK_WAIT_TIMEOUT"].includes(error.code)) {
        return res.status(409).json({
            success: false,
            message: "Conflit lors de la rédaction du rapport",
            data: null
        });
    }

    console.error(error);

    return res.status(500).json({
        success: false,
        message: "Erreur interne du serveur",
        data: null
    });
}

// Rédiger un compte rendu
async function creer(req, res) {
    let connexion;

    try {
        const utilisateur = req.session.utilisateur;

        const { id_rdv, diagnostic, resultat } = req.body || {};

        if (!Number.isSafeInteger(id_rdv) || id_rdv <= 0) {
            erreur(400, "Identifiant de rendez-vous invalide");
        }

        if (typeof diagnostic !== "string" ||
            !diagnostic.trim() ||
            Buffer.byteLength(diagnostic, "utf8") > 65535) {
            erreur(400, "Diagnostic invalide");
        }

        if (!["REPARE", "A_REVOIR", "IRREPARABLE"].includes(resultat)) {
            erreur(400, "Résultat invalide");
        }

        connexion = await pool.getConnection();
        await connexion.beginTransaction();

        const [references] = await connexion.execute(
            `SELECT p.id_demande, r.id_creneau
             FROM rendez_vous r
             JOIN proposition p
               ON p.id_proposition = r.id_proposition
             WHERE r.id_rdv = ?`,
            [id_rdv]
        );

        if (!references.length) {
            erreur(404, "Rendez-vous introuvable");
        }

        const reference = references[0];

        const [demandes] = await connexion.execute(
            `SELECT * FROM demande
             WHERE id_demande = ? FOR UPDATE`,
            [reference.id_demande]
        );

        await connexion.execute(
            `SELECT id_creneau FROM creneau
             WHERE id_creneau = ? FOR UPDATE`,
            [reference.id_creneau]
        );

        const [rendezVous] = await connexion.execute(
            `SELECT r.*, p.id_reparateur,
                    p.statut AS statut_proposition
             FROM rendez_vous r
             JOIN proposition p
               ON p.id_proposition = r.id_proposition
             WHERE r.id_rdv = ?
             FOR UPDATE`,
            [id_rdv]
        );

        const rdv = rendezVous[0];
        const demande = demandes[0];

        if (!rdv || !demande) {
            erreur(404, "Rendez-vous introuvable");
        }

        if (rdv.id_reparateur !== utilisateur.id_utilisateur) {
            erreur(403, "Accès interdit");
        }

        if (rdv.statut !== "CONFIRME") {
            erreur(409, "Le rendez-vous doit être confirmé");
        }

        if (demande.statut !== "EN_COURS" ||
            rdv.statut_proposition !== "ACCEPTEE") {
            erreur(409, "État de la demande incompatible");
        }

        const [rapports] = await connexion.execute(
            `SELECT id_compte_rendu FROM compte_rendu
             WHERE id_rdv = ? FOR UPDATE`,
            [id_rdv]
        );

        if (rapports.length) {
            erreur(409, "Un rapport existe déjà");
        }

        const [insertion] = await connexion.execute(
            `INSERT INTO compte_rendu
             (id_rdv, diagnostic, resultat, date_redaction)
             VALUES (?, ?, ?, UTC_TIMESTAMP())`,
            [id_rdv, diagnostic.trim(), resultat]
        );

        await connexion.execute(
            `UPDATE rendez_vous
             SET statut = 'TERMINE'
             WHERE id_rdv = ?`,
            [id_rdv]
        );

        const statutDemande =
            resultat === "A_REVOIR"
                ? "ATTRIBUEE"
                : "CLOTUREE";

        await connexion.execute(
            `UPDATE demande
             SET statut = ?
             WHERE id_demande = ?`,
            [statutDemande, demande.id_demande]
        );

        const [nouveauRapport] = await connexion.execute(
            `SELECT * FROM compte_rendu
             WHERE id_compte_rendu = ?`,
            [insertion.insertId]
        );

        await connexion.commit();

        return res.status(201).json({
            success: true,
            message: "Compte rendu créé",
            data: {
                rapport: formatRapport(nouveauRapport[0])
            }
        });

    } catch (error) {
        if (connexion) {
            await connexion.rollback();
        }

        return repondreErreur(res, error);

    } finally {
        if (connexion) {
            connexion.release();
        }
    }
}

// Consulter le rapport d'un rendez-vous
async function consulter(req, res) {
    try {
        const id = Number(req.params.id);
        const utilisateur = req.session.utilisateur;

        if (!Number.isSafeInteger(id) || id <= 0) {
            erreur(400, "Identifiant invalide");
        }

        const [rows] = await pool.execute(
            selectIntervention + " WHERE r.id_rdv = ?",
            [id]
        );

        if (!rows.length) {
            erreur(404, "Rendez-vous introuvable");
        }

        const row = rows[0];

        const participant =
            (utilisateur.role === "BENEFICIAIRE" &&
             utilisateur.id_utilisateur === row.beneficiaire_id) ||
            (utilisateur.role === "REPARATEUR" &&
             utilisateur.id_utilisateur === row.reparateur_id);

        if (!participant) {
            erreur(403, "Accès interdit");
        }

        if (!row.id_compte_rendu) {
            erreur(404, "Compte rendu introuvable");
        }

        return res.json({
            success: true,
            message: "Compte rendu récupéré",
            data: {
                rapport: formatRapport(row)
            }
        });

    } catch (error) {
        return repondreErreur(res, error);
    }
}

// Consulter son historique
async function historique(req, res) {
    try {
        const utilisateur = req.session.utilisateur;

        const condition = utilisateur.role === "BENEFICIAIRE"
            ? "d.id_beneficiaire = ?"
            : "p.id_reparateur = ?";

        const [rows] = await pool.execute(
            selectIntervention +
            ` WHERE ${condition}
              AND cr.id_compte_rendu IS NOT NULL
              ORDER BY cr.date_redaction DESC,
                       cr.id_compte_rendu DESC`,
            [utilisateur.id_utilisateur]
        );

        return res.json({
            success: true,
            message: "Historique récupéré",
            data: {
                historique: rows.map(formatIntervention)
            }
        });

    } catch (error) {
        return repondreErreur(res, error);
    }
}

module.exports = {
    creer,
    consulter,
    historique
};