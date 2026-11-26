const pool = require("../db");

// Products of one order (price at the time of purchase);
// $1 in the SQL is an empty place; [orderId] fills it with the order number;
const getItems = async (orderId) => {
  const result = await pool.query(
    `SELECT order_items.id,
            order_items.product_id,
            order_items.quantity,
            order_items.price,
            products.name,
            products.image_url
     FROM order_items
     JOIN products ON products.id = order_items.product_id
     WHERE order_items.order_id = $1
     ORDER BY order_items.id`,
    [orderId]
  );
  return result.rows;
};

// User: my orders, newest first, with the first product name and image for the preview;
const findAllByUser = async (userId) => {
  const result = await pool.query(
    // My orders, newest first; for each order also the first product's name and image (for the card);
    `SELECT orders.id,
            orders.total_amount,
            orders.status,
            orders.created_at,
            (
              SELECT products.name
              FROM order_items
              JOIN products ON products.id = order_items.product_id
              WHERE order_items.order_id = orders.id
              ORDER BY order_items.id
              LIMIT 1
            ) AS preview_name,
            (
              SELECT products.image_url
              FROM order_items
              JOIN products ON products.id = order_items.product_id
              WHERE order_items.order_id = orders.id
              ORDER BY order_items.id
              LIMIT 1
            ) AS preview_image_url
     FROM orders
     WHERE orders.user_id = $1
     ORDER BY orders.created_at DESC`,
    [userId]
  );
  return result.rows;
};

// User: one of my orders with its items, or null;
const findByIdForUser = async (orderId, userId) => {
  const result = await pool.query(
    `SELECT id, total_amount, status, created_at
     FROM orders
     WHERE id = $1 AND user_id = $2`,
    [orderId, userId]
  );
  const order = result.rows[0];

  if (!order) {
    return null;
  }

  const items = await getItems(orderId);
  return { order, items };
};

// Admin: all orders with username and email, filtered by status if given;
const findAll = async (status) => {
  const result = await pool.query(
    `SELECT orders.id,
            orders.total_amount,
            orders.status,
            orders.created_at,
            users.username,
            users.email
     FROM orders
     JOIN users ON users.id = orders.user_id
     WHERE $1::text IS NULL OR orders.status = $1
     ORDER BY orders.created_at DESC`,
    [status || null]
  );
  return result.rows;
};

// Admin: any order with its items, or null;
const findById = async (orderId) => {
  const result = await pool.query(
    `SELECT orders.id,
            orders.total_amount,
            orders.status,
            orders.created_at,
            users.username,
            users.email
     FROM orders
     JOIN users ON users.id = orders.user_id
     WHERE orders.id = $1`,
    [orderId]
  );
  const order = result.rows[0];

  if (!order) {
    return null;
  }

  const items = await getItems(orderId);
  return { order, items };
};

// Admin: changes the order status, or null if not found;
const updateStatus = async (orderId, status) => {
  const result = await pool.query(
    `UPDATE orders
     SET status = $1
     WHERE id = $2
     RETURNING id, total_amount, status, created_at`,
    [status, orderId]
  );
  return result.rows[0] || null;
};

// Admin: deletes the order and its items, true if it was deleted;
const remove = async (orderId) => {
  await pool.query("DELETE FROM order_items WHERE order_id = $1", [orderId]);
  const result = await pool.query("DELETE FROM orders WHERE id = $1", [orderId]);
  return result.rowCount > 0;
};

module.exports = {
  findAllByUser,
  findByIdForUser,
  findAll,
  findById,
  updateStatus,
  remove,
};
