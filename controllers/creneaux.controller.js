const pool = require("../config/db");

const selection = `
    SELECT c.id_creneau,
           c.id_reparateur,
           DATE_FORMAT(c.date_debut,
               '%Y-%m-%dT%H:%i:%s.000Z') AS date_debut,
           DATE_FORMAT(c.date_fin,
               '%Y-%m-%dT%H:%i:%s.000Z') AS date_fin,
           (
               c.date_debut > UTC_TIMESTAMP()
               AND NOT EXISTS (
                   SELECT 1
                   FROM rendez_vous rv
                   WHERE rv.id_creneau = c.id_creneau
                   AND rv.statut IN ('EN_ATTENTE', 'CONFIRME')
               )
           ) AS disponible
    FROM creneau c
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

function idValide(id) {
    return /^[1-9][0-9]*$/.test(String(id))
        && Number(id) <= 4294967295;
}

function convertirDate(valeur) {
    if (typeof valeur !== "string" ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.000)?Z$/.test(valeur)) {
        return null;
    }

    const date = new Date(valeur);

    if (!Number.isFinite(date.getTime())) return null;

    const normalisee = valeur.replace(/Z$/, ".000Z")
        .replace(".000.000Z", ".000Z");

    if (date.toISOString() !== normalisee) return null;

    return date.toISOString()
        .slice(0, 19)
        .replace("T", " ");
}

function formaterCreneau(creneau) {
    return {
        ...creneau,
        disponible: Boolean(creneau.disponible)
    };
}

async function lister(req, res) {
    const id = req.query.id_reparateur;

    if (!idValide(id)) {
        return erreur(res, 400, "Identifiant réparateur invalide");
    }

    try {
        const [reparateurs] = await pool.execute(
            `SELECT id_utilisateur
             FROM reparateur
             WHERE id_utilisateur = ?`,
            [id]
        );

        if (!reparateurs.length) {
            return erreur(res, 404, "Réparateur introuvable");
        }

        const [creneaux] = await pool.execute(
            selection + `
                WHERE c.id_reparateur = ?
                HAVING disponible = 1
                ORDER BY c.date_debut`,
            [id]
        );

        return succes(res, 200, "Créneaux disponibles", {
            creneaux: creneaux.map(formaterCreneau)
        });

    } catch (error) {
        return erreur(res, 500, "Erreur interne du serveur");
    }
}

async function mesCreneaux(req, res) {
    const id = req.session.utilisateur.id_utilisateur;

    try {
        const [creneaux] = await pool.execute(
            selection + `
                WHERE c.id_reparateur = ?
                ORDER BY c.date_debut`,
            [id]
        );

        return succes(res, 200, "Créneaux récupérés", {
            creneaux: creneaux.map(formaterCreneau)
        });

    } catch (error) {
        return erreur(res, 500, "Erreur interne du serveur");
    }
}

async function creer(req, res) {
    const { date_debut, date_fin } = req.body || {};
    const id = req.session.utilisateur.id_utilisateur;

    const debut = convertirDate(date_debut);
    const fin = convertirDate(date_fin);

    if (!debut || !fin ||
        debut >= fin ||
        new Date(date_debut).getTime() <= Date.now()) {
        return erreur(res, 400, "Dates de disponibilité invalides");
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [reparateurs] = await connection.execute(
            `SELECT id_utilisateur
             FROM reparateur
             WHERE id_utilisateur = ?
             FOR UPDATE`,
            [id]
        );

        if (!reparateurs.length) {
            await connection.rollback();
            return erreur(res, 404, "Réparateur introuvable");
        }

        const [chevauchements] = await connection.execute(
            `SELECT id_creneau
             FROM creneau
             WHERE id_reparateur = ?
             AND date_debut < ?
             AND date_fin > ?
             FOR UPDATE`,
            [id, fin, debut]
        );

        if (chevauchements.length) {
            await connection.rollback();

            return erreur(res, 409, "Chevauchement de créneaux");
        }

        const [result] = await connection.execute(
            `INSERT INTO creneau
             (id_reparateur, date_debut, date_fin)
             VALUES (?, ?, ?)`,
            [id, debut, fin]
        );

        const [rows] = await connection.execute(
            selection + " WHERE c.id_creneau = ?",
            [result.insertId]
        );

        await connection.commit();

        return succes(res, 201, "Créneau créé", {
            creneau: formaterCreneau(rows[0])
        });

    } catch (error) {
        if (connection) {
            await connection.rollback().catch(() => {});
        }

        console.error("Erreur création créneau :", error.code);

        if (["ER_LOCK_DEADLOCK", "ER_LOCK_WAIT_TIMEOUT"]
            .includes(error.code)) {
            return erreur(res, 409, "Opération en cours. Réessayez.");
        }

        return erreur(res, 500, "Erreur interne du serveur");

    } finally {
        if (connection) connection.release();
    }
}

async function supprimer(req, res) {
    const id_creneau = req.params.id;
    const id = req.session.utilisateur.id_utilisateur;

    if (!idValide(id_creneau)) {
        return erreur(res, 400, "Identifiant invalide");
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        await connection.execute(
            `SELECT id_utilisateur
             FROM reparateur
             WHERE id_utilisateur = ?
             FOR UPDATE`,
            [id]
        );

        const [rows] = await connection.execute(
            `SELECT id_reparateur
             FROM creneau
             WHERE id_creneau = ?
             FOR UPDATE`,
            [id_creneau]
        );

        if (!rows.length) {
            await connection.rollback();
            return erreur(res, 404, "Créneau introuvable");
        }

        if (rows[0].id_reparateur !== id) {
            await connection.rollback();
            return erreur(res, 403, "Accès interdit");
        }

        const [rendezVous] = await connection.execute(
            `SELECT id_rdv
             FROM rendez_vous
             WHERE id_creneau = ?
             FOR UPDATE`,
            [id_creneau]
        );

        if (rendezVous.length) {
            await connection.rollback();

            return erreur(res, 409,
                "Ce créneau appartient à un historique");
        }

        await connection.execute(
            "DELETE FROM creneau WHERE id_creneau = ?",
            [id_creneau]
        );

        await connection.commit();

        return succes(res, 200, "Créneau supprimé", {
            id_creneau: Number(id_creneau)
        });

    } catch (error) {
        if (connection) {
            await connection.rollback().catch(() => {});
        }

        if ([
            "ER_ROW_IS_REFERENCED_2",
            "ER_LOCK_DEADLOCK",
            "ER_LOCK_WAIT_TIMEOUT"
        ].includes(error.code)) {
            return erreur(res, 409, "Créneau utilisé ou opération en cours");
        }

        return erreur(res, 500, "Erreur interne du serveur");

    } finally {
        if (connection) connection.release();
    }
}

module.exports = {
    lister,
    mesCreneaux,
    creer,
    supprimer
};