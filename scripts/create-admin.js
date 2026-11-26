// Run once: node scripts/create-admin.js; makes an admin from .env;
require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("../db");

const createAdmin = async () => {
  const username = process.env.ADMIN_USERNAME || "admin_user";
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    console.error("Please add ADMIN_PASSWORD to your .env file");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Adds the admin; if this email already exists, only sets its role to admin
  // (the password does not change);
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'
     RETURNING id, username, email, role`,
    [username, email, passwordHash]
  );

  console.log("Admin is ready:", result.rows[0]);
  // Closes database connections so the script can finish;
  await pool.end();
};

// On any error: show it and stop the script with an error code;
createAdmin().catch((error) => {
  console.error("Could not create admin:", error);
  process.exit(1);
});
