const { body, param } = require("express-validator");

const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

const orderIdRule = [
  param("id").isInt({ min: 1 }).withMessage("Order id must be a positive number").toInt(),
];

const updateStatusRules = [
  ...orderIdRule,
  body("status")
    .isIn(ORDER_STATUSES)
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(", ")}`),
];

const completeOrderRules = [
  body("paymentIntentId").notEmpty().withMessage("paymentIntentId is required"),
];

module.exports = {
  orderIdRule,
  updateStatusRules,
  completeOrderRules,
};
