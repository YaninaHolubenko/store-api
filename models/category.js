const pool = require("../db");

// All categories sorted by name;
const getAll = async () => {
  const result = await pool.query("SELECT id, name FROM categories ORDER BY name");
  return result.rows;
};

// Admin: one category by id, or null;
const getById = async (id) => {
  const result = await pool.query("SELECT id, name FROM categories WHERE id = $1", [id]);
  return result.rows[0] || null;
};

// Admin: adds a category;
const create = async (name) => {
  const result = await pool.query("INSERT INTO categories (name) VALUES ($1) RETURNING id, name", [
    name,
  ]);
  return result.rows[0];
};

// Admin: renames a category, or null if not found;
const update = async (id, name) => {
  const result = await pool.query(
    "UPDATE categories SET name = $1 WHERE id = $2 RETURNING id, name",
    [name, id]
  );
  return result.rows[0] || null;
};

// Admin: how many products are in this category;
const countProducts = async (id) => {
  const result = await pool.query("SELECT COUNT(*) AS count FROM products WHERE category_id = $1", [
    id,
  ]);
  return Number(result.rows[0].count);
};

// Admin: deletes a category, true if it was deleted;
const remove = async (id) => {
  const result = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
  return result.rowCount > 0;
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  countProducts,
  remove,
};
