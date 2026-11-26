const express = require("express");
const orderController = require("../controllers/orderController");
const requireAuth = require("../middlewares/requireAuth");
const checkAdmin = require("../middlewares/checkAdmin");
const validate = require("../middlewares/validate");
const { orderIdRule, updateStatusRules, completeOrderRules } = require("../validators/order");

const router = express.Router();

router.use(requireAuth);

router.get("/", orderController.getMyOrders);
router.post("/complete", completeOrderRules, validate, orderController.completeOrder);

router.get("/admin", checkAdmin, orderController.getAllOrders);
router.get("/admin/:id", checkAdmin, orderIdRule, validate, orderController.getOrder);

router.get("/:id", orderIdRule, validate, orderController.getMyOrder);
router.patch("/:id", checkAdmin, updateStatusRules, validate, orderController.updateOrderStatus);
router.delete("/:id", checkAdmin, orderIdRule, validate, orderController.deleteOrder);

module.exports = router;
