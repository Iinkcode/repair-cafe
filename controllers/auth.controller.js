const bcrypt = require("bcrypt");
const pool = require("../config/db");

async function register(req, res) {
    const { nom, prenom, email, mot_de_passe, telephone, role } = req.body;

    if (
        typeof nom !== "string" || !nom.trim() ||
        typeof prenom !== "string" || !prenom.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof mot_de_passe !== "string" || !mot_de_passe
    ) {
        return res.status(400).json({
            success: false,
            message: "Champs obligatoires manquants ou invalides",
            data: null
        });
    }

    if (role !== "BENEFICIAIRE" && role !== "REPARATEUR") {
        return res.status(400).json({
            success: false,
            message: "Rôle invalide",
            data: null
        });
    }

    if (
        nom.trim().length > 80 ||
        prenom.trim().length > 80 ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        (telephone != null &&
            (typeof telephone !== "string" || telephone.length > 20))
    ) {
        return res.status(400).json({
            success: false,
            message: "Informations personnelles invalides",
            data: null
        });
    }

    if (mot_de_passe.length < 8 ||
        Buffer.byteLength(mot_de_passe, "utf8") > 72) {
        return res.status(400).json({
            success: false,
            message: "Longueur du mot de passe invalide",
            data: null
        });
    }

    let connection;

    try {
        const hash = await bcrypt.hash(mot_de_passe, 12);

        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [result] = await connection.execute(
            `INSERT INTO utilisateur
            (nom, prenom, email, mot_de_passe, telephone)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nom.trim(),
                prenom.trim(),
                email.trim().toLowerCase(),
                hash,
                telephone || null
            ]
        );

        const id = result.insertId;

        if (role === "BENEFICIAIRE") {
            await connection.execute(
                "INSERT INTO beneficiaire (id_utilisateur) VALUES (?)",
                [id]
            );
        } else {
            await connection.execute(
                "INSERT INTO reparateur (id_utilisateur) VALUES (?)",
                [id]
            );
        }

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Inscription réussie",
            data: {
                utilisateur: {
                    id_utilisateur: id,
                    nom: nom.trim(),
                    prenom: prenom.trim(),
                    email: email.trim().toLowerCase(),
                    role: role
                }
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Cet email est déjà utilisé",
                data: null
            });
        }

        console.error("Erreur inscription :", error.code);

        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

async function login(req, res) {
    const { email, mot_de_passe } = req.body || {};

    if (
        typeof email !== "string" || !email.trim() ||
        typeof mot_de_passe !== "string" || !mot_de_passe ||
        Buffer.byteLength(mot_de_passe, "utf8") > 72
    ) {
        return res.status(400).json({
            success: false,
            message: "Identifiants invalides",
            data: null
        });
    }

    try {
        const [rows] = await pool.execute(
            `SELECT u.id_utilisateur, u.nom, u.prenom,
                    u.email, u.mot_de_passe,
                    CASE
                        WHEN b.id_utilisateur IS NOT NULL
                             AND r.id_utilisateur IS NULL
                            THEN 'BENEFICIAIRE'
                        WHEN r.id_utilisateur IS NOT NULL
                             AND b.id_utilisateur IS NULL
                            THEN 'REPARATEUR'
                        ELSE NULL
                    END AS role
             FROM utilisateur u
             LEFT JOIN beneficiaire b
                 ON u.id_utilisateur = b.id_utilisateur
             LEFT JOIN reparateur r
                 ON u.id_utilisateur = r.id_utilisateur
             WHERE u.email = ?`,
            [email.trim().toLowerCase()]
        );

        const user = rows[0];

        if (!user || !user.role ||
            !(await bcrypt.compare(mot_de_passe, user.mot_de_passe))) {
            return res.status(401).json({
                success: false,
                message: "Email ou mot de passe incorrect",
                data: null
            });
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.utilisateur = {
            id_utilisateur: user.id_utilisateur,
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            role: user.role
        };

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        return res.status(200).json({
            success: true,
            message: "Connexion réussie",
            data: {
                utilisateur: req.session.utilisateur
            }
        });

    } catch (error) {
        console.error("Erreur login :", error.code);

        return res.status(500).json({
            success: false,
            message: "Erreur interne du serveur",
            data: null
        });
    }
}

function me(req, res) {
    return res.status(200).json({
        success: true,
        message: "Session actuelle",
        data: {
            utilisateur: req.session.utilisateur || null
        }
    });
}

function logout(req, res) {
    if (!req.session.utilisateur) {
        return res.status(401).json({
            success: false,
            message: "Utilisateur non connecté",
            data: null
        });
    }

    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Erreur lors de la déconnexion",
                data: null
            });
        }

        res.clearCookie("repair.sid");

        return res.status(200).json({
            success: true,
            message: "Déconnexion réussie",
            data: {}
        });
    });
}

module.exports = { register, login, me, logout };