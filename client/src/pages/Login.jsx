import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../api";
import Container from "../components/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import GoogleLoginButton from "../components/ui/GoogleLoginButton";
import { useAuth } from "../contexts/AuthContext";
import { checkLoginForm } from "../utils/validation";
import styles from "./Login.module.css";

// Login page: username or email and password, or Google;
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  // Page to return to after login (set by ProtectedRoute or ProductDetails);
  const from = location.state?.from || "/";
  const message = location.state?.message;

  const [form, setForm] = useState({ username: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Check on the client first, the server checks again;
    const errors = checkLoginForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsLoading(true);
    try {
      const data = await login(form.username.trim(), form.password);
      setUser(data.user);
      navigate(from, { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container>
      <div className={styles.content}>
        <h1>Login</h1>

        {message && <Alert variant="info">{message}</Alert>}

        {error && (
          <Alert variant="error" onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <FormInput
            label="Username or email"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={fieldErrors.username}
            placeholder="Enter username or email"
            autoComplete="username"
          />

          <FormInput
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors.password}
            placeholder="Enter password"
            autoComplete="current-password"
          />

          <Button type="submit" disabled={isLoading} className={styles.submitButton}>
            {isLoading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className={styles.divider} />
        <GoogleLoginButton from={from} />

        {/* Keeps the return page and message when switching to Register */}
        <div className={styles.bottomText}>
          Don't have an account?{" "}
          <Link to="/register" state={location.state}>
            Register
          </Link>
        </div>
      </div>
    </Container>
  );
};

export default Login;
