const mysql = require("mysql2/promise");
const fs = require("node:fs");

const ssl = {
    rejectUnauthorized: true
};

if (process.env.DB_SSL_CA) {
    ssl.ca = fs.readFileSync(process.env.DB_SSL_CA);
}

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
    timezone: "Z",
    ssl: ssl
});

pool.on("connection", connection => {
    connection.query("SET time_zone = '+00:00'", error => {
        if (error) {
            console.error(error.code);
            connection.destroy();
        }
    });
});

module.exports = pool;