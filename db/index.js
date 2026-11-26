require("dotenv").config();
const { Pool } = require("pg");

const isProduction = process.env.NODE_ENV === "production";

/* Pool - a set of ready database connections;
On Render: one DATABASE_URL from Neon, on localhost: separate PG_ variables from .env; */
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      // Neon stores our database for the live site and needs an SSL connection;
      ssl: isProduction ? { rejectUnauthorized: false } : undefined,
    })
  : new Pool({
      user: process.env.PG_USER,
      host: process.env.PG_HOST,
      database: process.env.PG_DATABASE,
      password: process.env.PG_PASSWORD,
      port: Number(process.env.PG_PORT),
    });

module.exports = pool;
