const express = require("express");
const categoryController = require("../controllers/categoryController");
const requireAuth = require("../middlewares/requireAuth");
const checkAdmin = require("../middlewares/checkAdmin");
const validate = require("../middlewares/validate");
const { categoryIdRule, categoryNameRule } = require("../validators/category");

const router = express.Router();

router.get("/", categoryController.getCategories);

router.post(
  "/",
  requireAuth,
  checkAdmin,
  categoryNameRule,
  validate,
  categoryController.createCategory
);

router.put(
  "/:id",
  requireAuth,
  checkAdmin,
  categoryIdRule,
  categoryNameRule,
  validate,
  categoryController.updateCategory
);

router.delete(
  "/:id",
  requireAuth,
  checkAdmin,
  categoryIdRule,
  validate,
  categoryController.deleteCategory
);

module.exports = router;
