const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const validate = require("../middlewares/validate");
const { registerRules, loginRules } = require("../validators/auth");

const router = express.Router();

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { error: "Too many registrations, please try again later" },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { error: "Too many failed login attempts, please try again in 15 minutes" },
});

router.post("/register", registerLimiter, registerRules, validate, authController.register);
router.post("/login", loginLimiter, loginRules, validate, authController.login);
router.post("/logout", authController.logout);
router.get("/session", authController.getSession);
router.get("/google", authController.googleLogin);
router.get("/google/callback", authController.googleCallback);

module.exports = router;
