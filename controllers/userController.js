const bcrypt = require("bcrypt");
const User = require("../models/user");
const { PASSWORD_PATTERN } = require("../validators/auth");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

const getMyProfile = async (req, res, next) => {
  try {
    const passwordHash = await User.findPasswordHashById(req.user.id);
    const { id, username, email, role } = req.user;

    res.json({ user: { id, username, email, role, hasPassword: passwordHash !== "" } });
  } catch (error) {
    next(error);
  }
};

const checkPasswordChange = async (body, currentPasswordHash) => {
  const { currentPassword, newPassword, newPasswordConfirm } = body;

  if (currentPasswordHash) {
    if (!currentPassword) {
      return "Please enter your current password";
    }

    const isCurrentPasswordCorrect = await bcrypt.compare(currentPassword, currentPasswordHash);
    if (!isCurrentPasswordCorrect) {
      return "Current password is wrong";
    }
  }

  if (!newPassword) {
    return "Please enter a new password";
  }

  if (newPassword.length < 8 || newPassword.length > 100) {
    return "New password must be between 8 and 100 characters";
  }

  if (!PASSWORD_PATTERN.test(newPassword)) {
    return "New password must have a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_";
  }

  if (!newPasswordConfirm) {
    return "Please confirm your new password";
  }

  if (newPassword !== newPasswordConfirm) {
    return "New passwords do not match";
  }

  return "";
};

const updateMyProfile = async (req, res, next) => {
  try {
    const { username, email, currentPassword, newPassword, newPasswordConfirm } = req.body;
    let newPasswordHash = null;

    const isChangingPassword =
      currentPassword !== undefined ||
      newPassword !== undefined ||
      newPasswordConfirm !== undefined;

    if (isChangingPassword) {
      const currentPasswordHash = await User.findPasswordHashById(req.user.id);
      const passwordError = await checkPasswordChange(req.body, currentPasswordHash);

      if (passwordError) {
        return res.status(400).json({ error: passwordError });
      }

      newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    }

    const user = await User.update(req.user.id, {
      username,
      email,
      passwordHash: newPasswordHash,
    });

    res.json({ user });
  } catch (error) {
    if (error.code === "23505" && error.constraint.includes("email")) {
      return res.status(409).json({ error: `Email "${req.body.email}" is already taken` });
    }
    if (error.code === "23505") {
      return res.status(409).json({ error: `Username "${req.body.username}" is already taken` });
    }
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const search = req.query.search || null;
    // Pagination: limit - users per page, offset - how many users to skip;
    const limit = Math.max(Number(req.query.limit) || 20, 1);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const users = await User.list({ search, limit, offset });
    const total = await User.count(search);

    res.json({ users, total, limit, offset });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getUsers,
};
