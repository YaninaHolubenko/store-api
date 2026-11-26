const pool = require("../db");

// Finds a user by id (Passport uses it on every request to fill req.user);
const findById = async (id) => {
  const result = await pool.query("SELECT id, username, email, role FROM users WHERE id = $1", [
    id,
  ]);
  return result.rows[0] || null;
};

// Finds a user by email (Google login);
const findByEmail = async (email) => {
  const result = await pool.query(
    "SELECT id, username, email, role FROM users WHERE email = LOWER($1)",
    [email]
  );
  return result.rows[0] || null;
};

// Finds a user by username (to make a unique username for Google users);
const findByUsername = async (username) => {
  const result = await pool.query(
    "SELECT id, username, email, role FROM users WHERE username = $1",
    [username]
  );
  return result.rows[0] || null;
};

// Finds a user by username or email, with the password hash (login and register);
const findByUsernameOrEmail = async (username, email) => {
  const result = await pool.query(
    "SELECT id, username, email, role, password_hash FROM users WHERE username = $1 OR email = LOWER($2)",
    [username, email]
  );
  return result.rows[0] || null;
};

// Password hash of a user, or "" if there is none (Google users have no password);
const findPasswordHashById = async (id) => {
  const result = await pool.query("SELECT password_hash FROM users WHERE id = $1", [id]);
  return result.rows[0]?.password_hash || "";
};

// Adds a new user (register or first Google login);
const create = async ({ username, email, passwordHash }) => {
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, role`,
    [username, email, passwordHash]
  );
  return result.rows[0];
};

// Changes username, email or password; COALESCE keeps the old value if the new one is empty;
const update = async (id, { username, email, passwordHash }) => {
  const result = await pool.query(
    `UPDATE users
     SET username = COALESCE($1, username),
         email = COALESCE($2, email),
         password_hash = COALESCE($3, password_hash)
     WHERE id = $4
     RETURNING id, username, email, role`,
    [username || null, email || null, passwordHash || null, id]
  );
  return result.rows[0] || null;
};

// Admin: users for one page, newest first; search by username or email;
const list = async ({ search, limit, offset }) => {
  const searchPattern = search ? `%${search}%` : null;
  const result = await pool.query(
    `SELECT id, username, email, role, created_at
     FROM users
     WHERE $1::text IS NULL OR username ILIKE $1 OR email ILIKE $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [searchPattern, limit, offset]
  );
  return result.rows;
};

// Admin: how many users match the search (for pagination);
const count = async (search) => {
  const searchPattern = search ? `%${search}%` : null;
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM users
     WHERE $1::text IS NULL OR username ILIKE $1 OR email ILIKE $1`,
    [searchPattern]
  );
  return result.rows[0].total;
};

module.exports = {
  findById,
  findByEmail,
  findByUsername,
  findByUsernameOrEmail,
  findPasswordHashById,
  create,
  update,
  list,
  count,
};
