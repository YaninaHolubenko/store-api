const bcrypt = require("bcrypt");
const passport = require("passport");
const User = require("../models/user");

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

// User data without the password hash;
const toPublicUser = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  role: user.role,
});

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findByUsernameOrEmail(username, email);
    if (existingUser && existingUser.username === username) {
      return res.status(409).json({ error: `Username "${username}" is already taken` });
    }
    if (existingUser) {
      return res.status(409).json({ error: `Email "${email}" is already taken` });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await User.create({ username, email, passwordHash });

    req.login(newUser, (error) => {
      if (error) {
        return next(error);
      }
      res.status(201).json({ user: toPublicUser(newUser) });
    });
  } catch (error) {
    next(error);
  }
};

const login = (req, res, next) => {
  passport.authenticate("local", (error, user, info) => {
    if (error) {
      return next(error);
    }

    if (!user) {
      return res.status(401).json({ error: info.message });
    }

    req.login(user, (loginError) => {
      if (loginError) {
        return next(loginError);
      }
      res.json({ user: toPublicUser(user) });
    });
  })(req, res, next);
};

const logout = (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });
};

const getSession = (req, res) => {
  if (!req.isAuthenticated()) {
    return res.json({ user: null });
  }
  res.json({ user: toPublicUser(req.user) });
};

const googleLogin = passport.authenticate("google", { scope: ["profile", "email"] });

const googleCallback = [
  passport.authenticate("google", { failureRedirect: `${CLIENT_URL}/login` }),
  (req, res) => {
    res.redirect(CLIENT_URL);
  },
];

module.exports = {
  register,
  login,
  logout,
  getSession,
  googleLogin,
  googleCallback,
};
