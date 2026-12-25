const pool = require("../config/db");

const selection = `
    SELECT p.id_proposition, p.id_demande, d.titre,
           p.id_reparateur, u.nom, u.prenom,
           p.message, p.date_proposition, p.statut
    FROM proposition p
    JOIN demande d ON p.id_demande = d.id_demande
    JOIN utilisateur u ON p.id_reparateur = u.id_utilisateur
`;

function erreur(res, statut, message) {
    return res.status(statut).json({
        success: false,
        message,
        data: null
    });
}

function succes(res, statut, message, data) {
    return res.status(statut).json({
        success: true,
        message,
        data
    });
}

function identifiantValide(id) {
    return /^[1-9][0-9]*$/.test(String(id))
        && Number(id) <= 4294967295;
}

async function lireProposition(db, id) {
    const [rows] = await db.execute(
        selection + " WHERE p.id_proposition = ?",
        [id]
    );

    return rows[0];
}

function erreurMetier(statut, message) {
    const error = new Error(message);
    error.statut = statut;
    throw error;
}

async function transaction(res, action) {
    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const resultat = await action(connection);

        await connection.commit();

        return succes(
            res,
            resultat.statut,
            resultat.message,
            resultat.data
        );

    } catch (error) {
        if (connection) {
            await connection.rollback().catch(() => {});
        }

        if (error.statut) {
            return erreur(res, error.statut, error.message);
        }

        if (error.code === "ER_DUP_ENTRY") {
            return erreur(res, 409, "Proposition déjà existante");
        }

        if (
            error.code === "ER_LOCK_DEADLOCK" ||
            error.code === "ER_LOCK_WAIT_TIMEOUT"
        ) {
            return erreur(res, 409, "Opération en cours. Réessayez.");
        }

        console.error("Erreur proposition :", error.code);

        return erreur(res, 500, "Erreur interne du serveur");

    } finally {
        if (connection) connection.release();
    }
}

async function creer(req, res) {
    const { id_demande, message } = req.body || {};
    const id_reparateur = req.session.utilisateur.id_utilisateur;

    if (
        !identifiantValide(id_demande) ||
        typeof message !== "string" ||
        !message.trim() ||
        Buffer.byteLength(message, "utf8") > 65535
    ) {
        return erreur(res, 400, "Données invalides");
    }

    return transaction(res, async connection => {
        const [demandes] = await connection.execute(
            `SELECT id_demande, id_competence, statut
             FROM demande
             WHERE id_demande = ?
             FOR UPDATE`,
            [id_demande]
        );

        const demande = demandes[0];

        if (!demande) {
            erreurMetier(404, "Demande introuvable");
        }

        if (demande.statut !== "OUVERTE") {
            erreurMetier(409, "La demande n'est plus ouverte");
        }

        const [competences] = await connection.execute(
            `SELECT id_competence
             FROM posseder
             WHERE id_reparateur = ?
             AND id_competence = ?
             FOR SHARE`,
            [id_reparateur, demande.id_competence]
        );

        if (!competences.length) {
            erreurMetier(403, "Compétence requise non possédée");
        }

        const [result] = await connection.execute(
            `INSERT INTO proposition
             (id_demande, id_reparateur, message,
              statut, date_proposition)
             VALUES (?, ?, ?, 'EN_ATTENTE', UTC_TIMESTAMP())`,
            [id_demande, id_reparateur, message.trim()]
        );

        const proposition = await lireProposition(
            connection, result.insertId
        );

        return {
            statut: 201,
            message: "Proposition envoyée",
            data: { proposition }
        };
    });
}

async function mesPropositions(req, res) {
    try {
        const id = req.session.utilisateur.id_utilisateur;

        const [propositions] = await pool.execute(
            selection + `
                WHERE p.id_reparateur = ?
                ORDER BY p.date_proposition DESC,
                         p.id_proposition DESC`,
            [id]
        );

        return succes(res, 200, "Propositions récupérées", {
            propositions
        });

    } catch (error) {
        return erreur(res, 500, "Erreur interne du serveur");
    }
}

async function propositionsDemande(req, res) {
    const id_demande = req.params.id;
    const id = req.session.utilisateur.id_utilisateur;

    if (!identifiantValide(id_demande)) {
        return erreur(res, 400, "Identifiant invalide");
    }

    try {
        const [demandes] = await pool.execute(
            `SELECT id_beneficiaire
             FROM demande
             WHERE id_demande = ?`,
            [id_demande]
        );

        if (!demandes.length) {
            return erreur(res, 404, "Demande introuvable");
        }

        if (demandes[0].id_beneficiaire !== id) {
            return erreur(res, 403, "Accès interdit");
        }

        const [propositions] = await pool.execute(
            selection + `
                WHERE p.id_demande = ?
                ORDER BY p.date_proposition DESC,
                         p.id_proposition DESC`,
            [id_demande]
        );

        return succes(res, 200, "Propositions récupérées", {
            propositions
        });

    } catch (error) {
        return erreur(res, 500, "Erreur interne du serveur");
    }
}

async function changerStatut(req, res, action) {
    const id_proposition = req.params.id;
    const utilisateur = req.session.utilisateur;

    if (!identifiantValide(id_proposition)) {
        return erreur(res, 400, "Identifiant invalide");
    }

    return transaction(res, async connection => {

        const [references] = await connection.execute(
            `SELECT id_demande
             FROM proposition
             WHERE id_proposition = ?`,
            [id_proposition]
        );

        if (!references.length) {
            erreurMetier(404, "Proposition introuvable");
        }

        const id_demande = references[0].id_demande;

        const [demandes] = await connection.execute(
            `SELECT id_beneficiaire, statut
             FROM demande
             WHERE id_demande = ?
             FOR UPDATE`,
            [id_demande]
        );

        const demande = demandes[0];

        if (!demande) {
            erreurMetier(404, "Demande introuvable");
        }

        const [propositions] = await connection.execute(
            `SELECT id_reparateur, statut
             FROM proposition
             WHERE id_proposition = ?
             AND id_demande = ?
             FOR UPDATE`,
            [id_proposition, id_demande]
        );

        const proposition = propositions[0];

        if (!proposition) {
            erreurMetier(404, "Proposition introuvable");
        }

        if (action === "retirer") {
            if (
                proposition.id_reparateur !==
                utilisateur.id_utilisateur
            ) {
                erreurMetier(403, "Accès interdit");
            }
        } else {
            if (
                demande.id_beneficiaire !==
                utilisateur.id_utilisateur
            ) {
                erreurMetier(403, "Accès interdit");
            }
        }

        if (
            demande.statut !== "OUVERTE" ||
            proposition.statut !== "EN_ATTENTE"
        ) {
            erreurMetier(409, "Changement de statut impossible");
        }

        if (action === "accepter") {
            await connection.execute(
                `UPDATE proposition
                 SET statut = 'ACCEPTEE'
                 WHERE id_proposition = ?`,
                [id_proposition]
            );

            await connection.execute(
                `UPDATE proposition
                 SET statut = 'REFUSEE'
                 WHERE id_demande = ?
                 AND id_proposition <> ?
                 AND statut = 'EN_ATTENTE'`,
                [id_demande, id_proposition]
            );

            await connection.execute(
                `UPDATE demande
                 SET statut = 'ATTRIBUEE'
                 WHERE id_demande = ?`,
                [id_demande]
            );

        } else {
            const statut = action === "refuser"
                ? "REFUSEE"
                : "RETIREE";

            await connection.execute(
                `UPDATE proposition
                 SET statut = ?
                 WHERE id_proposition = ?`,
                [statut, id_proposition]
            );
        }

        const resultat = await lireProposition(
            connection, id_proposition
        );

        return {
            statut: 200,
            message: "Statut de la proposition modifié",
            data: { proposition: resultat }
        };
    });
}

function accepter(req, res) {
    return changerStatut(req, res, "accepter");
}

function refuser(req, res) {
    return changerStatut(req, res, "refuser");
}

function retirer(req, res) {
    return changerStatut(req, res, "retirer");
}

module.exports = {
    creer,
    mesPropositions,
    propositionsDemande,
    accepter,
    refuser,
    retirer
};