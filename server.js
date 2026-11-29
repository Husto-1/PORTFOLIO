
const express = require("express");
const path = require("path");
const sql = require("mssql/msnodesqlv8");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

// SQL Server configuration copied from the working test-db.js
const dbConfig = {
    server: "DESKTOP-PK86BAT\\SQLEXPRESS",
    database: "HusseinPortfolioDB",
    driver: "ODBC Driver 18 for SQL Server",
    options: {
        trustedConnection: true,
        trustServerCertificate: true
    }
};

let dbPool = null;

// Connect to SQL Server
async function connectDatabase() {
    try {
        dbPool = await new sql.ConnectionPool(dbConfig).connect();

        console.log("SQL Server connected successfully!");
        console.log("Database: HusseinPortfolioDB");
    } catch (error) {
        dbPool = null;
        console.error("SQL Server connection failed:");
        console.error(error);
    }
}

// Existing API
app.get("/api", (req, res) => {
    res.json({
        message: "Hussein's Portfolio Backend is working!"
    });
});

// Database status
app.get("/api/db-status", (req, res) => {
    res.json({
        connected: Boolean(dbPool && dbPool.connected),
        database: "HusseinPortfolioDB"
    });
});

// Save contact form messages
app.post("/api/contact", async (req, res) => {
    const { name, email, subject, message } = req.body || {};

    if (
        typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof subject !== "string" || !subject.trim() ||
        typeof message !== "string" || !message.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Please fill in all fields."
        });
    }

    if (!dbPool || !dbPool.connected) {
        return res.status(503).json({
            success: false,
            message: "Database is not connected."
        });
    }

    try {
        await dbPool.request()
            .input("Name", sql.NVarChar(100), name.trim())
            .input("Email", sql.NVarChar(255), email.trim())
            .input("Subject", sql.NVarChar(200), subject.trim())
            .input("Message", sql.NVarChar(sql.MAX), message.trim())
            .query(`
                INSERT INTO dbo.ContactMessages
                    (Name, Email, Subject, Message)
                VALUES
                    (@Name, @Email, @Subject, @Message)
            `);

        return res.status(201).json({
            success: true,
            message: "Your message was saved successfully!"
        });
    } catch (error) {
        console.error("Contact database error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not save your message."
        });
    }
});

// Start server and connect to database
const server = app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}`);
    await connectDatabase();
});

// Graceful shutdown
async function shutdown() {
    try {
        if (dbPool) {
            await dbPool.close();
        }
    } catch (error) {
        console.error("Database close error:", error.message);
    }

    server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
