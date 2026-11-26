// Run once: node scripts/init-db.js; creates all tables from db/init.sql (Neon and localhost);
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../db");

const initDatabase = async () => {
  // Reads db/init.sql as text; __dirname = the folder of this script;
  const sql = fs.readFileSync(path.join(__dirname, "../db/init.sql"), "utf8");
  // Sends all the SQL to the database;
  await pool.query(sql);
  console.log("Database is ready");
  // Closes database connections so the script can finish;
  await pool.end();
};

// On any error: show it and stop the script with an error code;
initDatabase().catch((error) => {
  console.error("Database setup failed:", error);
  process.exit(1);
});
