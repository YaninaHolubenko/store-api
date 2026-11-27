const { body, param } = require("express-validator");

const categoryIdRule = [
  param("id").isInt({ min: 1 }).withMessage("Category id must be a positive number").toInt(),
];

const categoryNameRule = [
  body("name")
    .isString()
    .withMessage("Category name is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ max: 255 })
    .withMessage("Category name can be at most 255 characters"),
];

module.exports = {
  categoryIdRule,
  categoryNameRule,
};
