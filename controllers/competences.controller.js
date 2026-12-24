const pool = require("../config/db");

async function getCompetences(req, res) {
    try {
        const [competences] = await pool.execute(
            `SELECT id_competence, libelle, description
             FROM competence
             ORDER BY libelle`
        );

        return res.json({
            success: true,
            message: "Compétences récupérées",
            data: { competences }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

async function getMesCompetences(req, res) {
    try {
        const id = req.session.utilisateur.id_utilisateur;

        const [competences] = await pool.execute(
            `SELECT c.id_competence, c.libelle, c.description
             FROM competence c
             JOIN posseder p
                 ON c.id_competence = p.id_competence
             WHERE p.id_reparateur = ?
             ORDER BY c.libelle`,
            [id]
        );

        return res.json({
            success: true,
            message: "Mes compétences récupérées",
            data: { competences }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

async function ajouterCompetence(req, res) {
    const { id_competence } = req.body || {};
    const id = req.session.utilisateur.id_utilisateur;

    if (!Number.isInteger(id_competence) ||
        id_competence <= 0 || id_competence > 4294967295) {
        return res.status(400).json({
            success: false,
            message: "Identifiant de compétence invalide",
            data: null
        });
    }

    try {
        const [rows] = await pool.execute(
            `SELECT id_competence, libelle, description
             FROM competence
             WHERE id_competence = ?`,
            [id_competence]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Compétence introuvable",
                data: null
            });
        }

        await pool.execute(
            `INSERT INTO posseder
                (id_reparateur, id_competence)
             VALUES (?, ?)`,
            [id, id_competence]
        );

        return res.status(201).json({
            success: true,
            message: "Compétence ajoutée",
            data: { competence: rows[0] }
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Compétence déjà possédée",
                data: null
            });
        }

        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

async function supprimerCompetence(req, res) {
    const id_competence = Number(req.params.id);
    const id = req.session.utilisateur.id_utilisateur;

    if (!Number.isInteger(id_competence) ||
        id_competence <= 0 || id_competence > 4294967295) {
        return res.status(400).json({
            success: false,
            message: "Identifiant invalide",
            data: null
        });
    }

    try {
        const [result] = await pool.execute(
            `DELETE FROM posseder
             WHERE id_reparateur = ?
             AND id_competence = ?`,
            [id, id_competence]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Compétence non possédée",
                data: null
            });
        }

        return res.json({
            success: true,
            message: "Compétence retirée",
            data: { id_competence }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

module.exports = {
    getCompetences,
    getMesCompetences,
    ajouterCompetence,
    supprimerCompetence
};