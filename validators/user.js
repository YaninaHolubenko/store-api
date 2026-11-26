const { body } = require("express-validator");
const { usernameRule } = require("./auth");

const updateProfileRules = [
  usernameRule(body("username").optional()),

  body("email").optional().trim().isEmail().withMessage("Please enter a valid email").toLowerCase(),
];

module.exports = {
  updateProfileRules,
};
