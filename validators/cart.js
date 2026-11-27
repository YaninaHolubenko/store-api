const { body, param } = require("express-validator");

const addItemRules = [
  body("productId")
    .not()
    .isArray()
    .withMessage("productId must be a positive number")
    .bail()
    .isInt({ min: 1 })
    .withMessage("productId must be a positive number")
    .toInt(),
  body("quantity")
    .not()
    .isArray()
    .withMessage("Quantity must be at least 1")
    .bail()
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1")
    .toInt(),
];

const updateItemRules = [
  param("id").isInt({ min: 1 }).withMessage("Cart item id must be a positive number").toInt(),
  body("quantity")
    .not()
    .isArray()
    .withMessage("Quantity must be at least 1")
    .bail()
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1")
    .toInt(),
];

const itemIdRule = [
  param("id").isInt({ min: 1 }).withMessage("Cart item id must be a positive number").toInt(),
];

module.exports = {
  addItemRules,
  updateItemRules,
  itemIdRule,
};
