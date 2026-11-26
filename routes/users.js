const express = require("express");
const rateLimit = require("express-rate-limit");
const userController = require("../controllers/userController");
const requireAuth = require("../middlewares/requireAuth");
const checkAdmin = require("../middlewares/checkAdmin");
const validate = require("../middlewares/validate");
const { updateProfileRules } = require("../validators/user");

const router = express.Router();

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  skip: (req) => req.body.currentPassword === undefined,
  keyGenerator: (req) => String(req.user.id),
  message: { error: "Too many failed password attempts, please try again in 15 minutes" },
});

router.use(requireAuth);

router.get("/", checkAdmin, userController.getUsers);
router.get("/me", userController.getMyProfile);
router.patch("/me", passwordLimiter, updateProfileRules, validate, userController.updateMyProfile);

module.exports = router;
