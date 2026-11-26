require("dotenv").config();
const express = require("express");
// Adds security headers to every response (for example, blocks the site from being shown inside another site);
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
// Keeps the user logged in between requests with a session cookie;
const session = require("express-session");
// Stores sessions in PostgreSQL;
const PgSessionStore = require("connect-pg-simple")(session);
// Handles user login: username and password, and Google;
const passport = require("passport");
// Database connection pool (used here to store sessions in PostgreSQL);
const pool = require("./db");
const setupPassport = require("./config/passport");
const setupSwagger = require("./swagger");
// Routes for register, login, logout, current session and Google login;
const authRouter = require("./routes/auth");
const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const cartRouter = require("./routes/cart");
const ordersRouter = require("./routes/orders");
const paymentsRouter = require("./routes/payments");
const usersRouter = require("./routes/users");

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";
// Session cookie lifetime: one week in milliseconds;
const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

// Client addresses that are allowed to call this API (CORS);
const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

// Needed on Render for secure cookies and rate limit by IP;
if (isProduction) {
  app.set("trust proxy", 1); // trust first proxy;
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(compression());

app.use(
  session({
    name: "store.sid",
    secret: process.env.SESSION_SECRET,
    // Do not save the session again if nothing changed;
    resave: false,
    // Do not create a session for guests, only after login;
    saveUninitialized: false,
    // Start the one week again on every request;
    rolling: true,
    // Sessions in PostgreSQL on Render, in server memory on localhost;
    store: isProduction ? new PgSessionStore({ pool, createTableIfMissing: true }) : undefined,
    cookie: {
      httpOnly: true,
      // Send the cookie only over https on Render;
      secure: isProduction,
      // "lax" - from our own site and when a user opens our site by a link (not strict);
      sameSite: isProduction ? "none" : "lax",
      maxAge: ONE_WEEK,
    },
  })
);

// Sets up login rules: username and password, and Google (config/passport.js);
setupPassport();
app.use(passport.initialize());
// Gets the logged in user from the session and puts it in req.user;
app.use(passport.session());

// Health check: Render calls it to see if the server is running;
app.get("/healthz", (req, res) => {
  res.send("ok");
});

setupSwagger(app);

// Routers;
app.use("/auth", authRouter);
app.use("/products", productsRouter);
app.use("/categories", categoriesRouter);
app.use("/cart", cartRouter);
app.use("/orders", ordersRouter);
app.use("/payments", paymentsRouter);
app.use("/users", usersRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler: catches all errors from next(error);
app.use((error, req, res, next) => {
  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }
  // Do not show details of server errors to users;
  res.status(status).json({ error: status === 500 ? "Server error" : error.message });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
