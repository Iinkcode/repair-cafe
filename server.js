require("dotenv").config();

const express = require("express");
const path = require("path");
const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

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