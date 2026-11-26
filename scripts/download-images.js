/* Run once after import-products.js: saves DummyJSON images into client/public/products
and points products to these local files (also needed for the Neon database); */

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("../db");

const IMAGES_FOLDER = path.join(__dirname, "..", "client", "public", "products");

const makeFileName = (imageUrl) => {
  const urlParts = imageUrl.split("/");
  const productFolder = urlParts[urlParts.length - 2];
  const extension = path.extname(urlParts[urlParts.length - 1]);
  return productFolder + extension;
};

const downloadImages = async () => {
  fs.mkdirSync(IMAGES_FOLDER, { recursive: true });

  const result = await pool.query(
    "SELECT id, image_url FROM products WHERE image_url LIKE 'https://cdn.dummyjson.com/%'"
  );
  let savedCount = 0;

  for (const product of result.rows) {
    const fileName = makeFileName(product.image_url);
    const filePath = path.join(IMAGES_FOLDER, fileName);
    let isFileReady = fs.existsSync(filePath);

    if (!isFileReady) {
      const response = await fetch(product.image_url);

      if (response.ok) {
        const imageData = Buffer.from(await response.arrayBuffer());
        fs.writeFileSync(filePath, imageData);
        isFileReady = true;
      } else {
        console.log(`Could not download ${product.image_url}`);
      }
    }

    if (isFileReady) {
      await pool.query("UPDATE products SET image_url = $1 WHERE id = $2", [
        `/products/${fileName}`,
        product.id,
      ]);
      savedCount += 1;
    }
  }

  console.log(`Saved ${savedCount} images`);
  await pool.end();
};

downloadImages().catch((error) => {
  console.error("Image download failed:", error);
  process.exit(1);
});
