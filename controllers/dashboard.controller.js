const pool = require("../config/db");

async function dashboardReparateur(req, res) {
    try {
        const id = req.session.utilisateur.id_utilisateur;

        const [rows] = await pool.execute(
            `SELECT * FROM v_dashboard_reparateur
             WHERE id_reparateur = ?`,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Réparateur introuvable",
                data: null
            });
        }

        return res.json({
            success: true,
            message: "Dashboard récupéré",
            data: {
                dashboard: rows[0]
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

module.exports = { dashboardReparateur };