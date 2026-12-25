require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const pool = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const utilisateursRoutes = require("./routes/utilisateurs.routes");
const competencesRoutes = require("./routes/competences.routes");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    name: "repair.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000
    }
}));

app.use(express.static(path.join(__dirname, "public")));

app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

app.use("/api", (req, res, next) => {
    const methods = ["POST", "PUT", "PATCH", "DELETE"];
    const origin = req.get("Origin");

    if (methods.includes(req.method) &&
        origin &&
        origin !== `http://localhost:${PORT}`) {
        return res.status(403).json({
            success: false,
            message: "Origine non autorisée",
            data: null
        });
    }

    next();
});

app.use("/api/auth", authRoutes);
app.use("/api/utilisateurs", utilisateursRoutes);
app.use("/api/competences", competencesRoutes);
app.use("/api/demandes", require("./routes/demandes.routes"));
app.use("/api/propositions", require("./routes/propositions.routes"));
app.use("/api/creneaux", require("./routes/creneaux.routes"));
app.use("/api/rendez-vous", require("./routes/rendezvous.routes"));
app.use("/api/reparateurs/dashboard", require("./routes/dashboard.routes"));
app.use("/api/rapports", require("./routes/rapports.routes"));
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Serveur Repair Café opérationnel",
        data: {
            status: "OK"
        }
    });
});

async function start() {
    try {
        await pool.query("SELECT 1");
        console.log("MySQL connecté avec succès");

        app.listen(PORT, () => {
            console.log(`Repair Café : http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Erreur de connexion MySQL :", error.message);
        await pool.end();
        process.exitCode = 1;
    }
}

start();