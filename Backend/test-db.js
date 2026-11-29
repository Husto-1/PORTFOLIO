
const sql = require("mssql/msnodesqlv8");

const config = {
    server: "DESKTOP-PK86BAT\\SQLEXPRESS",
    database: "HusseinPortfolioDB",
    driver: "ODBC Driver 18 for SQL Server",
    options: {
        trustedConnection: true,
        trustServerCertificate: true
    }
};

async function testConnection() {
    try {
        const pool = await sql.connect(config);

        const result = await pool.request().query(`
            SELECT
                @@SERVERNAME AS ServerName,
                DB_NAME() AS DatabaseName,
                OBJECT_ID(
                    'dbo.ContactMessages',
                    'U'
                ) AS TableId
        `);

        console.log("DATABASE CONNECTION SUCCESSFUL!");
        console.table(result.recordset);

        await pool.close();
        process.exit(0);
    } catch (error) {
        console.error("DATABASE TEST FAILED:");
        console.error(error);
        process.exit(1);
    }
}

testConnection();
