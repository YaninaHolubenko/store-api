const { body, param } = require("express-validator");

const isImageUrl = (value) => {
  if (!value) {
    return true;
  }
  return value.startsWith("http://") || value.startsWith("https://") || value.startsWith("/");
};

const isCategoryId = (value) => value === null || (Number.isInteger(value) && value > 0);

const productRules = [
  body("name")
    .isString()
    .withMessage("Name must be between 1 and 50 characters")
    .bail()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Name must be between 1 and 50 characters"),
  body("description")
    .optional()
    .isString()
    .withMessage("Description can be at most 1000 characters")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description can be at most 1000 characters"),
  body("price")
    .not()
    .isArray()
    .withMessage("Price must be 0 or more")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("Price must be 0 or more")
    .toFloat(),
  body("stock")
    .not()
    .isArray()
    .withMessage("Stock must be a whole number, 0 or more")
    .bail()
    .isInt({ min: 0 })
    .withMessage("Stock must be a whole number, 0 or more")
    .toInt(),
  body("image_url")
    .optional({ nullable: true })
    .custom(isImageUrl)
    .withMessage("Image URL must start with http://, https:// or /")
    .isLength({ max: 200 })
    .withMessage("Image URL can be at most 200 characters"),
  body("categoryId")
    .optional({ nullable: true })
    .custom(isCategoryId)
    .withMessage("categoryId must be a positive number or null"),
];

const productIdRule = [
  param("id").isInt({ min: 1 }).withMessage("Product id must be a positive number").toInt(),
];

module.exports = {
  productRules,
  productIdRule,
};
