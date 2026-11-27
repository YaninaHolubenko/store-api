const { body } = require("express-validator");

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*_])[A-Za-z\d!@#$%^&*_]+$/;

const usernameRule = (field) =>
  field
    .isString()
    .withMessage("Username must be between 3 and 30 characters")
    .bail()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be between 3 and 30 characters")
    .matches(/^[A-Za-z0-9_]+$/)
    .withMessage("Username can only contain English letters, digits and underscore");

const registerRules = [
  usernameRule(body("username")),

  body("email")
    .isString()
    .withMessage("Please enter a valid email")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email")
    .toLowerCase(),

  body("password")
    .isString()
    .withMessage("Password must be between 8 and 100 characters")
    .bail()
    .isLength({ min: 8, max: 100 })
    .withMessage("Password must be between 8 and 100 characters")
    .matches(PASSWORD_PATTERN)
    .withMessage(
      "Password must have a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_"
    ),
];

const loginRules = [
  body("username")
    .isString()
    .withMessage("Username is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Username is required"),
  body("password")
    .isString()
    .withMessage("Password is required")
    .bail()
    .notEmpty()
    .withMessage("Password is required"),
];

module.exports = {
  PASSWORD_PATTERN,
  usernameRule,
  registerRules,
  loginRules,
};
