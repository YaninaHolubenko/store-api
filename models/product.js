const pool = require("../db");

// Columns we return for a product (used in every query below);
const PRODUCT_COLUMNS = "id, name, description, price, stock, image_url, category_id";

// All products, newest first;
const getAll = async () => {
  const result = await pool.query(`SELECT ${PRODUCT_COLUMNS} FROM products ORDER BY id DESC`);
  return result.rows;
};

// Products of one category, newest first;
const getAllByCategory = async (categoryId) => {
  const result = await pool.query(
    `SELECT ${PRODUCT_COLUMNS} FROM products WHERE category_id = $1 ORDER BY id DESC`,
    [categoryId]
  );
  return result.rows;
};

// One product by id, or null;
const getById = async (id) => {
  const result = await pool.query(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`, [id]);
  return result.rows[0] || null;
};

// Admin: adds a product; empty image or category is saved as null;
const create = async ({ name, description, price, stock, image_url, categoryId }) => {
  const result = await pool.query(
    `INSERT INTO products (name, description, price, stock, image_url, category_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PRODUCT_COLUMNS}`,
    [name, description, price, stock, image_url || null, categoryId || null]
  );
  return result.rows[0];
};

// Admin: changes a product, or null if not found;
const update = async (id, { name, description, price, stock, image_url, categoryId }) => {
  const result = await pool.query(
    `UPDATE products
     SET name = $1,
         description = $2,
         price = $3,
         stock = $4,
         image_url = $5,
         category_id = $6
     WHERE id = $7
     RETURNING ${PRODUCT_COLUMNS}`,
    [name, description, price, stock, image_url || null, categoryId || null, id]
  );
  return result.rows[0] || null;
};

// Admin: in how many orders this product is (to block deleting);
const countOrders = async (id) => {
  const result = await pool.query(
    "SELECT COUNT(DISTINCT order_id) AS count FROM order_items WHERE product_id = $1",
    [id]
  );
  return Number(result.rows[0].count);
};

// Admin: removes the product from all carts, then deletes it; true if deleted;
const remove = async (id) => {
  await pool.query("DELETE FROM cart_items WHERE product_id = $1", [id]);
  const result = await pool.query("DELETE FROM products WHERE id = $1", [id]);
  return result.rowCount > 0;
};

module.exports = {
  getAll,
  getAllByCategory,
  getById,
  create,
  update,
  countOrders,
  remove,
};
