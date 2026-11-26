const express = require("express");
const cartController = require("../controllers/cartController");
const requireAuth = require("../middlewares/requireAuth");
const validate = require("../middlewares/validate");
const { addItemRules, updateItemRules, itemIdRule } = require("../validators/cart");

const router = express.Router();

router.use(requireAuth);

router.get("/", cartController.getCart);
router.post("/items", addItemRules, validate, cartController.addItem);
router.patch("/items/:id", updateItemRules, validate, cartController.updateItem);
router.delete("/items/:id", itemIdRule, validate, cartController.removeItem);

module.exports = router;
