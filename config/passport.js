const bcrypt = require("bcrypt");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/user");

const checkPassword = async (username, password, done) => {
  try {
    const user = await User.findByUsernameOrEmail(username, username);

    if (!user || !user.password_hash) {
      return done(null, false, { message: "Wrong username or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordCorrect) {
      return done(null, false, { message: "Wrong username or password" });
    }

    done(null, user);
  } catch (error) {
    done(error);
  }
};

const makeUniqueUsername = async (name) => {
  const cleanName = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .slice(0, 20)
    .replace(/^_+|_+$/g, "");
  const baseName = cleanName.length >= 3 ? cleanName : "user";

  let username = baseName;
  let number = 1;

  while (await User.findByUsername(username)) {
    username = `${baseName}_${number}`;
    number += 1;
  }

  return username;
};

const findOrCreateGoogleUser = async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;

    if (!email) {
      return done(null, false, { message: "Google account has no email" });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return done(null, existingUser);
    }

    const username = await makeUniqueUsername(profile.displayName || email.split("@")[0]);
    const newUser = await User.create({ username, email, passwordHash: "" });
    done(null, newUser);
  } catch (error) {
    done(error);
  }
};

const setupPassport = () => {
  passport.use(new LocalStrategy(checkPassword));

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/callback",
      },
      findOrCreateGoogleUser
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user || false);
    } catch (error) {
      done(error);
    }
  });
};

module.exports = setupPassport;
