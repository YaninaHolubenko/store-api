const express = require("express");
const productController = require("../controllers/productController");
const requireAuth = require("../middlewares/requireAuth");
const checkAdmin = require("../middlewares/checkAdmin");
const validate = require("../middlewares/validate");
const { productRules, productIdRule } = require("../validators/product");

const router = express.Router();

router.get("/", productController.getProducts);
router.get("/:id", productIdRule, validate, productController.getProduct);

router.get(
  "/:id/orders-count",
  requireAuth,
  checkAdmin,
  productIdRule,
  validate,
  productController.getProductOrdersCount
);

router.post("/", requireAuth, checkAdmin, productRules, validate, productController.createProduct);

router.put(
  "/:id",
  requireAuth,
  checkAdmin,
  productIdRule,
  productRules,
  validate,
  productController.updateProduct
);

router.delete(
  "/:id",
  requireAuth,
  checkAdmin,
  productIdRule,
  validate,
  productController.deleteProduct
);

module.exports = router;
