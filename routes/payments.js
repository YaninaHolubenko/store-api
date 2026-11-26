const express = require("express");
const paymentController = require("../controllers/paymentController");
const requireAuth = require("../middlewares/requireAuth");

const router = express.Router();

router.post("/create-intent", requireAuth, paymentController.createPaymentIntent);

module.exports = router;
