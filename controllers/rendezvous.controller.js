const pool = require("../config/db");

const selectRendezVous = `
    SELECT
        r.id_rdv,
        r.id_proposition,
        r.id_creneau,
        d.id_demande,
        d.titre,
        r.date_reservation,
        c.date_debut,
        c.date_fin,
        r.statut,
        b.id_utilisateur AS beneficiaire_id,
        b.nom AS beneficiaire_nom,
        b.prenom AS beneficiaire_prenom,
        u.id_utilisateur AS reparateur_id,
        u.nom AS reparateur_nom,
        u.prenom AS reparateur_prenom
    FROM rendez_vous r
    JOIN proposition p ON p.id_proposition = r.id_proposition
    JOIN demande d ON d.id_demande = p.id_demande
    JOIN creneau c ON c.id_creneau = r.id_creneau
    JOIN utilisateur b ON b.id_utilisateur = d.id_beneficiaire
    JOIN utilisateur u ON u.id_utilisateur = p.id_reparateur
`;

function formatRendezVous(r) {
    return {
        id_rdv: r.id_rdv,
        id_proposition: r.id_proposition,
        id_creneau: r.id_creneau,
        id_demande: r.id_demande,
        titre: r.titre,
        date_reservation: r.date_reservation,
        date_debut: r.date_debut,
        date_fin: r.date_fin,
        statut: r.statut,
        beneficiaire: {
            id_utilisateur: r.beneficiaire_id,
            nom: r.beneficiaire_nom,
            prenom: r.beneficiaire_prenom
        },
        reparateur: {
            id_utilisateur: r.reparateur_id,
            nom: r.reparateur_nom,
            prenom: r.reparateur_prenom
        }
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
            message: "Conflit de réservation, veuillez réessayer",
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

async function transaction(res, operation) {
    let connexion;

    try {
        connexion = await pool.getConnection();
        await connexion.beginTransaction();

        const resultat = await operation(connexion);

        await connexion.commit();

        return res.status(resultat.status).json({
            success: true,
            message: resultat.message,
            data: resultat.data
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

async function recupererRendezVous(connexion, id) {
    const [rows] = await connexion.execute(
        selectRendezVous + " WHERE r.id_rdv = ?",
        [id]
    );

    return formatRendezVous(rows[0]);
}

// Consulter ses rendez-vous
async function lister(req, res) {
    try {
        const utilisateur = req.session.utilisateur;

        const condition = utilisateur.role === "BENEFICIAIRE"
            ? "d.id_beneficiaire = ?"
            : "p.id_reparateur = ?";

        const [rows] = await pool.execute(
            selectRendezVous +
            ` WHERE ${condition}
              ORDER BY r.date_reservation DESC, r.id_rdv DESC`,
            [utilisateur.id_utilisateur]
        );

        return res.json({
            success: true,
            message: "Rendez-vous récupérés",
            data: {
                rendez_vous: rows.map(formatRendezVous)
            }
        });

    } catch (error) {
        return repondreErreur(res, error);
    }
}

// Réserver un créneau
async function reserver(req, res) {
    return transaction(res, async (connexion) => {
        const idUtilisateur = req.session.utilisateur.id_utilisateur;
        const { id_proposition, id_creneau } = req.body || {};

        if (!Number.isInteger(id_proposition) ||
            !Number.isInteger(id_creneau) ||
            id_proposition <= 0 ||
            id_creneau <= 0) {
            erreur(400, "Identifiants invalides");
        }

        const [references] = await connexion.execute(
            `SELECT id_demande FROM proposition
             WHERE id_proposition = ?`,
            [id_proposition]
        );

        if (!references.length) {
            erreur(404, "Proposition introuvable");
        }

        const [demandes] = await connexion.execute(
            `SELECT * FROM demande
             WHERE id_demande = ? FOR UPDATE`,
            [references[0].id_demande]
        );

        const demande = demandes[0];

        if (!demande) {
            erreur(404, "Demande introuvable");
        }

        if (demande.id_beneficiaire !== idUtilisateur) {
            erreur(403, "Accès interdit");
        }

        if (demande.statut !== "ATTRIBUEE") {
            erreur(409, "La demande doit être attribuée");
        }

        const [propositions] = await connexion.execute(
            `SELECT * FROM proposition
             WHERE id_proposition = ? FOR UPDATE`,
            [id_proposition]
        );

        const proposition = propositions[0];

        if (!proposition || proposition.statut !== "ACCEPTEE") {
            erreur(409, "La proposition doit être acceptée");
        }

        const [creneaux] = await connexion.execute(
            `SELECT *,
                date_debut > UTC_TIMESTAMP() AS futur
             FROM creneau
             WHERE id_creneau = ? FOR UPDATE`,
            [id_creneau]
        );

        const creneau = creneaux[0];

        if (!creneau) {
            erreur(404, "Créneau introuvable");
        }

        if (creneau.id_reparateur !== proposition.id_reparateur) {
            erreur(400, "Créneau d'un autre réparateur");
        }

        if (!creneau.futur) {
            erreur(409, "Ce créneau est passé");
        }

        const [occupations] = await connexion.execute(
            `SELECT id_rdv FROM rendez_vous
             WHERE creneau_actif = ?
                OR proposition_active = ?
             FOR UPDATE`,
            [id_creneau, id_proposition]
        );

        if (occupations.length) {
            erreur(409, "Une réservation active existe déjà");
        }

        const [resultat] = await connexion.execute(
            `INSERT INTO rendez_vous
             (id_proposition, id_creneau, statut, date_reservation)
             VALUES (?, ?, 'EN_ATTENTE', UTC_TIMESTAMP())`,
            [id_proposition, id_creneau]
        );

        const rendezVous = await recupererRendezVous(
            connexion,
            resultat.insertId
        );

        return {
            status: 201,
            message: "Rendez-vous réservé",
            data: { rendez_vous: rendezVous }
        };
    });
}

// Confirmer, refuser ou annuler un rendez-vous
async function changerStatut(req, res, action) {
    return transaction(res, async (connexion) => {
        const id = Number(req.params.id);
        const utilisateur = req.session.utilisateur;

        if (!Number.isSafeInteger(id) || id <= 0) {
            erreur(400, "Identifiant invalide");
        }

        const [references] = await connexion.execute(
            `SELECT p.id_demande, r.id_creneau
             FROM rendez_vous r
             JOIN proposition p
               ON p.id_proposition = r.id_proposition
             WHERE r.id_rdv = ?`,
            [id]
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

        const demande = demandes[0];

        await connexion.execute(
            `SELECT id_creneau FROM creneau
             WHERE id_creneau = ? FOR UPDATE`,
            [reference.id_creneau]
        );

        const [rows] = await connexion.execute(
            `SELECT r.*, p.id_reparateur,
                    p.statut AS statut_proposition
             FROM rendez_vous r
             JOIN proposition p
               ON p.id_proposition = r.id_proposition
             WHERE r.id_rdv = ? FOR UPDATE`,
            [id]
        );

        const rendezVous = rows[0];

        if (!rendezVous || !demande) {
            erreur(404, "Rendez-vous introuvable");
        }

        if (action === "ANNULE") {
            if (demande.id_beneficiaire !== utilisateur.id_utilisateur) {
                erreur(403, "Accès interdit");
            }

            if (!["EN_ATTENTE", "CONFIRME"].includes(rendezVous.statut)) {
                erreur(409, "Ce rendez-vous ne peut plus être annulé");
            }

        } else {
            if (rendezVous.id_reparateur !== utilisateur.id_utilisateur) {
                erreur(403, "Accès interdit");
            }

            if (rendezVous.statut !== "EN_ATTENTE") {
                erreur(409, "Le rendez-vous doit être en attente");
            }
        }

        const statutAttendu = rendezVous.statut === "CONFIRME"
            ? "EN_COURS"
            : "ATTRIBUEE";

        if (demande.statut !== statutAttendu ||
            rendezVous.statut_proposition !== "ACCEPTEE") {
            erreur(409, "État de la demande incompatible");
        }

        const statutDemande = action === "CONFIRME"
            ? "EN_COURS"
            : "ATTRIBUEE";

        await connexion.execute(
            `UPDATE rendez_vous
             SET statut = ?
             WHERE id_rdv = ?`,
            [action, id]
        );

        await connexion.execute(
            `UPDATE demande
             SET statut = ?
             WHERE id_demande = ?`,
            [statutDemande, demande.id_demande]
        );

        const resultat = await recupererRendezVous(connexion, id);

        const messages = {
            CONFIRME: "Rendez-vous confirmé",
            REFUSE: "Rendez-vous refusé",
            ANNULE: "Rendez-vous annulé"
        };

        return {
            status: 200,
            message: messages[action],
            data: { rendez_vous: resultat }
        };
    });
}

function confirmer(req, res) {
    return changerStatut(req, res, "CONFIRME");
}

function refuser(req, res) {
    return changerStatut(req, res, "REFUSE");
}

function annuler(req, res) {
    return changerStatut(req, res, "ANNULE");
}

module.exports = {
    lister,
    reserver,
    confirmer,
    refuser,
    annuler
};