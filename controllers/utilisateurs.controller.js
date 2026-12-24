const pool = require("../config/db");

async function lireProfil(id, role, db = pool) {
    const [rows] = await db.execute(
        `SELECT id_utilisateur, nom, prenom, email,
                telephone, date_inscription
         FROM utilisateur
         WHERE id_utilisateur = ?`,
        [id]
    );

    if (!rows.length) return null;

    const profil = { ...rows[0], role };

    if (role === "REPARATEUR") {
        const [details] = await db.execute(
            `SELECT biographie, experience, ville
             FROM reparateur
             WHERE id_utilisateur = ?`,
            [id]
        );

        if (!details.length) return null;

        Object.assign(profil, details[0]);
    }

    return profil;
}

async function getMe(req, res) {
    try {
        const { id_utilisateur, role } = req.session.utilisateur;

        const profil = await lireProfil(id_utilisateur, role);

        if (!profil) {
            return res.status(404).json({
                success: false,
                message: "Profil introuvable",
                data: null
            });
        }

        return res.json({
            success: true,
            message: "Profil récupéré",
            data: { utilisateur: profil }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

async function updateMe(req, res) {
    const { id_utilisateur, role } = req.session.utilisateur;

    const {
        nom, prenom, email, telephone,
        biographie, experience, ville
    } = req.body || {};

    if (
        typeof nom !== "string" || !nom.trim() ||
        nom.trim().length > 80 ||
        typeof prenom !== "string" || !prenom.trim() ||
        prenom.trim().length > 80 ||
        typeof email !== "string" ||
        email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        (telephone != null &&
            (typeof telephone !== "string" || telephone.length > 20))
    ) {
        return res.status(400).json({
            success: false,
            message: "Informations personnelles invalides",
            data: null
        });
    }

    if (role === "REPARATEUR") {
        if (
            (biographie != null &&
                (typeof biographie !== "string" ||
                 Buffer.byteLength(biographie, "utf8") > 65535)) ||
            (experience != null &&
                (!Number.isInteger(experience) ||
                 experience < 0 || experience > 4294967295)) ||
            (ville != null &&
                (typeof ville !== "string" || ville.length > 100))
        ) {
            return res.status(400).json({
                success: false,
                message: "Informations du réparateur invalides",
                data: null
            });
        }
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const ancienProfil = await lireProfil(
            id_utilisateur, role, connection
        );

        if (!ancienProfil) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Profil introuvable",
                data: null
            });
        }

        await connection.execute(
            `UPDATE utilisateur
             SET nom = ?, prenom = ?, email = ?, telephone = ?
             WHERE id_utilisateur = ?`,
            [
                nom.trim(),
                prenom.trim(),
                email.trim().toLowerCase(),
                telephone || null,
                id_utilisateur
            ]
        );

        if (role === "REPARATEUR") {
            await connection.execute(
                `UPDATE reparateur
                 SET biographie = ?, experience = ?, ville = ?
                 WHERE id_utilisateur = ?`,
                [
                    biographie ?? null,
                    experience ?? null,
                    ville ?? null,
                    id_utilisateur
                ]
            );
        }

        const profil = await lireProfil(
            id_utilisateur, role, connection
        );

        await connection.commit();

        req.session.utilisateur = {
            id_utilisateur,
            nom: profil.nom,
            prenom: profil.prenom,
            email: profil.email,
            role
        };

        return res.json({
            success: true,
            message: "Profil modifié",
            data: { utilisateur: profil }
        });

    } catch (error) {
        if (connection) await connection.rollback();

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Cet email est déjà utilisé",
                data: null
            });
        }

        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });

    } finally {
        if (connection) connection.release();
    }
}

async function getReparateur(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 4294967295) {
        return res.status(400).json({
            success: false,
            message: "Identifiant invalide",
            data: null
        });
    }

    try {
        const [rows] = await pool.execute(
            `SELECT u.id_utilisateur, u.nom, u.prenom,
                    r.biographie, r.experience, r.ville
             FROM utilisateur u
             JOIN reparateur r
                 ON u.id_utilisateur = r.id_utilisateur
             WHERE u.id_utilisateur = ?`,
            [id]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Réparateur introuvable",
                data: null
            });
        }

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
            message: "Réparateur récupéré",
            data: {
                reparateur: {
                    ...rows[0],
                    competences
                }
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

module.exports = { getMe, updateMe, getReparateur };