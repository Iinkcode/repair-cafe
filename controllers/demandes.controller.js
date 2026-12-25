const pool = require("../config/db");

const tris = {
    recent: "d.date_publication DESC, d.id_demande DESC",
    ancien: "d.date_publication ASC, d.id_demande ASC",
    urgence: `CASE d.urgence WHEN 'URGENTE' THEN 1 WHEN 'NORMALE' THEN 2 ELSE 3 END,
              d.date_publication DESC, d.id_demande DESC`
};

const colonnes = `
    SELECT d.id_demande, d.titre, d.nom_objet, d.description_panne, d.ville,
           d.urgence, d.date_publication, d.statut, d.id_competence,
           c.libelle AS competence,
           (SELECT COUNT(*) FROM proposition p
            WHERE p.id_demande = d.id_demande
              AND p.statut IN ('EN_ATTENTE', 'ACCEPTEE')) AS nombre_propositions
    FROM demande d
    JOIN competence c ON c.id_competence = d.id_competence`;

function erreur(res, statut, message) {
    return res.status(statut).json({ success: false, message, data: null });
}

function repondre(res, message, data) {
    return res.json({ success: true, message, data });
}

function panne(res, cause) {
    console.error("Erreur de lecture des demandes", cause.code || cause.name);
    return erreur(res, 500, "Impossible de charger les demandes.");
}

function entier(valeur, max = 4294967295) {
    return typeof valeur === "string" && /^[1-9][0-9]*$/.test(valeur)
        && Number(valeur) <= max;
}

const heureMaroc = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Casablanca",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});

// Convertir chaque minuit séparément, car le décalage horaire peut changer dans la journée.
function minuitUTC(jour) {
    let instant = jour;
    for (let i = 0; i < 2; i++) {
        const parts = {};
        for (const part of heureMaroc.formatToParts(instant)) {
            parts[part.type] = Number(part.value);
        }
        const local = Date.UTC(parts.year, parts.month - 1, parts.day,
            parts.hour, parts.minute, parts.second);
        instant += jour - local;
    }
    return new Date(instant);
}

async function lister(req, res) {
    const q = req.query;
    const utilisateur = req.session.utilisateur;
    const { page = "1", limit = "9", tri = "recent", mes_competences = "false" } = q;
    if (Object.values(q).some(v => typeof v !== "string") ||
        !entier(page) || !entier(limit, 50) || !Object.hasOwn(tris, tri) ||
        !["true", "false"].includes(mes_competences)) {
        return erreur(res, 400, "Paramètres de recherche invalides.");
    }

    const filtres = ["d.statut = 'OUVERTE'"];
    const valeurs = [];
    const recherche = (q.recherche || "").trim();
    if (recherche) {
        filtres.push(`(LOCATE(?, d.titre) > 0 OR LOCATE(?, d.nom_objet) > 0
                      OR LOCATE(?, d.description_panne) > 0)`);
        valeurs.push(recherche, recherche, recherche);
    }
    if (q.ville?.trim()) {
        filtres.push("d.ville = ?");
        valeurs.push(q.ville.trim());
    }
    if (q.id_competence !== undefined) {
        if (!entier(q.id_competence)) return erreur(res, 400, "Compétence invalide.");
        filtres.push("d.id_competence = ?");
        valeurs.push(Number(q.id_competence));
    }
    if (q.urgence !== undefined) {
        if (!["FAIBLE", "NORMALE", "URGENTE"].includes(q.urgence)) {
            return erreur(res, 400, "Urgence invalide.");
        }
        filtres.push("d.urgence = ?");
        valeurs.push(q.urgence);
    }
    if (q.date !== undefined) {
        const jour = Date.parse(q.date + "T00:00:00Z");
        if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(q.date) || !Number.isFinite(jour) ||
            new Date(jour).toISOString().slice(0, 10) !== q.date) {
            return erreur(res, 400, "Date de publication invalide.");
        }
        filtres.push("d.date_publication >= ? AND d.date_publication < ?");
        valeurs.push(minuitUTC(jour), minuitUTC(jour + 86400000));
    }
    if (mes_competences === "true") {
        if (!utilisateur) return erreur(res, 401, "Connexion requise.");
        if (utilisateur.role !== "REPARATEUR") {
            return erreur(res, 403, "Ce filtre est réservé aux réparateurs.");
        }
        filtres.push(`EXISTS (SELECT 1 FROM posseder s
                      WHERE s.id_competence = d.id_competence AND s.id_reparateur = ?)`);
        valeurs.push(utilisateur.id_utilisateur);
    }

    const where = " WHERE " + filtres.join(" AND ");
    const taille = Number(limit);
    const debut = (Number(page) - 1) * taille;
    try {
        const [compte] = await pool.execute("SELECT COUNT(*) AS total FROM demande d" + where, valeurs);
        const total = Number(compte[0].total);
        let demandes = [];
        if (debut < total) {
            const sql = colonnes + where + " ORDER BY " + tris[tri]
                + " LIMIT " + taille + " OFFSET " + debut;
            const [lignes] = await pool.execute(sql, valeurs);
            demandes = lignes;
        }
        return repondre(res, "Demandes récupérées", { demandes, total, page: Number(page), limit: taille });
    } catch (e) {
        return panne(res, e);
    }
}

async function mesDemandes(req, res) {
    try {
        const [demandes] = await pool.execute(
            colonnes + " WHERE d.id_beneficiaire = ? ORDER BY " + tris.recent,
            [req.session.utilisateur.id_utilisateur]
        );
        return repondre(res, "Vos demandes", { demandes });
    } catch (e) {
        return panne(res, e);
    }
}

async function detail(req, res) {
    if (!entier(req.params.id)) return erreur(res, 400, "Identifiant invalide.");
    const user = req.session.utilisateur;
    const beneficiaire = user?.role === "BENEFICIAIRE" ? user.id_utilisateur : null;
    const reparateur = user?.role === "REPARATEUR" ? user.id_utilisateur : null;
    try {
        const [lignes] = await pool.execute(colonnes + `
            WHERE d.id_demande = ? AND (
                d.statut = 'OUVERTE' OR d.id_beneficiaire = ?
                OR EXISTS (SELECT 1 FROM proposition p
                           WHERE p.id_demande = d.id_demande
                             AND p.id_reparateur = ? AND p.statut = 'ACCEPTEE')
            )`, [Number(req.params.id), beneficiaire, reparateur]);
        if (!lignes.length) return erreur(res, 404, "Demande introuvable ou indisponible.");
        return repondre(res, "Demande récupérée", { demande: lignes[0] });
    } catch (e) {
        return panne(res, e);
    }
}

module.exports = { lister, mesDemandes, detail };
