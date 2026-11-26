/* Run once: node scripts/import-products.js; adds 100 demo products and their categories
from DummyJSON (products that already exist are skipped); */

require("dotenv").config();
const pool = require("../db");

const DUMMY_PRODUCTS_URL = "https://dummyjson.com/products?limit=100";

const findOrCreateCategory = async (name) => {
  const result = await pool.query(
    `INSERT INTO categories (name)
     VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [name]
  );
  return result.rows[0].id;
};

const importProducts = async () => {
  const response = await fetch(DUMMY_PRODUCTS_URL);
  const data = await response.json();
  let addedCount = 0;

  for (const product of data.products) {
    const name = product.title.slice(0, 50);
    const existingProduct = await pool.query("SELECT id FROM products WHERE name = $1", [name]);

    if (existingProduct.rows.length === 0) {
      const categoryId = await findOrCreateCategory(product.category);
      const imageUrl = product.images[0] || product.thumbnail;

      await pool.query(
        `INSERT INTO products (name, description, price, stock, image_url, category_id)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [name, product.description, product.price, product.stock, imageUrl, categoryId]
      );
      addedCount += 1;
    }
  }

  console.log(`Added ${addedCount} products`);
  await pool.end();
};

importProducts().catch((error) => {
  console.error("Import failed:", error);
  process.exit(1);
});
