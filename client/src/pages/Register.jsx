import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { register } from "../api";
import Container from "../components/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import GoogleLoginButton from "../components/ui/GoogleLoginButton";
import { useAuth } from "../contexts/AuthContext";
import { checkRegisterForm } from "../utils/validation";
import styles from "./Register.module.css";

// Register page: creates an account and logs the user in;
const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  // Page to return to after registration (same as Login);
  const from = location.state?.from || "/";
  const message = location.state?.message;

  const [form, setForm] = useState({ username: "", email: "", password: "" });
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
    const errors = checkRegisterForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsLoading(true);
    try {
      const data = await register(form.username.trim(), form.email.trim(), form.password);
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
        <h1>Register</h1>

        {message && <Alert variant="info">{message}</Alert>}

        {error && (
          <Alert variant="error" onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <FormInput
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={fieldErrors.username}
            placeholder="Choose a username"
            autoComplete="username"
            helperText="3–30 English letters, digits or underscore."
          />

          <FormInput
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={fieldErrors.email}
            placeholder="you@example.com"
            autoComplete="email"
          />

          <FormInput
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors.password}
            placeholder="Create a password"
            autoComplete="new-password"
            helperText="At least 8 characters with a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_"
          />

          <Button type="submit" disabled={isLoading} className={styles.submitButton}>
            {isLoading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <div className={styles.divider} />
        <GoogleLoginButton from={from} />

        {/* Keeps the return page and message when switching to Login */}
        <div className={styles.bottomText}>
          Already have an account?{" "}
          <Link to="/login" state={location.state}>
            Login
          </Link>
        </div>
      </div>
    </Container>
  );
};

export default Register;
