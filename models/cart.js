const pool = require("../db");

// Finds the user's cart or creates an empty one; returns { id };
const findOrCreateByUser = async (userId) => {
  const existingCart = await pool.query("SELECT id FROM carts WHERE user_id = $1", [userId]);
  if (existingCart.rows.length > 0) {
    return existingCart.rows[0];
  }

  const newCart = await pool.query("INSERT INTO carts (user_id) VALUES ($1) RETURNING id", [
    userId,
  ]);
  return newCart.rows[0];
};

// Products in the cart with name, price, image and stock (from the products table);
const getItems = async (cartId) => {
  const result = await pool.query(
    `SELECT cart_items.id,
            cart_items.product_id,
            cart_items.quantity,
            products.name,
            products.price,
            products.image_url,
            products.stock
     FROM cart_items
     JOIN products ON products.id = cart_items.product_id
     WHERE cart_items.cart_id = $1
     ORDER BY cart_items.id`,
    [cartId]
  );
  return result.rows;
};

const findItemByProduct = async (cartId, productId) => {
  const result = await pool.query(
    "SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2",
    [cartId, productId]
  );
  return result.rows[0] || null;
};

const findItemForUser = async (itemId, userId) => {
  const result = await pool.query(
    `SELECT cart_items.id, products.name, products.stock
     FROM cart_items
     JOIN carts ON carts.id = cart_items.cart_id
     JOIN products ON products.id = cart_items.product_id
     WHERE cart_items.id = $1 AND carts.user_id = $2`,
    [itemId, userId]
  );
  return result.rows[0] || null;
};

const addItem = async (cartId, productId, quantity) => {
  const result = await pool.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity)
     VALUES ($1, $2, $3)
     RETURNING id, product_id, quantity`,
    [cartId, productId, quantity]
  );
  return result.rows[0];
};

const updateItemQuantity = async (itemId, quantity) => {
  const result = await pool.query(
    "UPDATE cart_items SET quantity = $1 WHERE id = $2 RETURNING id, product_id, quantity",
    [quantity, itemId]
  );
  return result.rows[0];
};

const removeItem = async (itemId, userId) => {
  const result = await pool.query(
    `DELETE FROM cart_items
     USING carts
     WHERE carts.id = cart_items.cart_id
       AND cart_items.id = $1
       AND carts.user_id = $2`,
    [itemId, userId]
  );
  return result.rowCount > 0;
};

const checkout = async (cartId, userId) => {
  // Takes one connection from the pool: a transaction must use the same connection;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    // JOIN adds name, price and stock to each cart item;
    // FOR UPDATE locks these rows until COMMIT, so two users cannot buy the last item at once;
    const itemsResult = await client.query(
      `SELECT cart_items.product_id,
              cart_items.quantity,
              products.name,
              products.price,
              products.stock
       FROM cart_items
       JOIN products ON products.id = cart_items.product_id
       WHERE cart_items.cart_id = $1
       FOR UPDATE`,
      [cartId]
    );
    const items = itemsResult.rows;

    if (items.length === 0) {
      const error = new Error("Your cart is empty");
      error.status = 400;
      throw error;
    }

    const itemWithoutStock = items.find((item) => item.quantity > item.stock);
    if (itemWithoutStock) {
      const error = new Error(
        `Only ${itemWithoutStock.stock} of "${itemWithoutStock.name}" in stock`
      );
      error.status = 409;
      throw error;
    }

    let totalAmount = 0;
    items.forEach((item) => {
      totalAmount += Number(item.price) * item.quantity;
    });

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, status)
       VALUES ($1, $2, 'paid')
       RETURNING id, total_amount, status`,
      [userId, totalAmount]
    );
    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.product_id, item.quantity, item.price]
      );
      await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
        item.quantity,
        item.product_id,
      ]);
    }

    await client.query("DELETE FROM cart_items WHERE cart_id = $1", [cartId]);
    await client.query("COMMIT");

    return order;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  findOrCreateByUser,
  getItems,
  findItemByProduct,
  findItemForUser,
  addItem,
  updateItemQuantity,
  removeItem,
  checkout,
};
