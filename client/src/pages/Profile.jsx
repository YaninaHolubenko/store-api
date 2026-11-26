import React, { useEffect, useState } from "react";
import { getMyProfile, updateMyProfile } from "../api";
import Container from "../components/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import Loader from "../components/ui/Loader";
import { useAuth } from "../contexts/AuthContext";
import { checkAccountForm, checkPasswordForm } from "../utils/validation";
import styles from "./Profile.module.css";

// Password fields are empty at the start and after a successful change;
const EMPTY_PASSWORD_FORM = { currentPassword: "", newPassword: "", newPasswordConfirm: "" };

// Profile page: change username and email, or the password;
const Profile = () => {
  const { user, setUser } = useAuth();

  const [accountForm, setAccountForm] = useState({ username: "", email: "" });
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [accountErrors, setAccountErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  // Google users have no password, so they do not need the current password;
  const [hasPassword, setHasPassword] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyProfile();
        setAccountForm({ username: data.user.username, email: data.user.email });
        setHasPassword(data.user.hasPassword);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleAccountChange = (event) => {
    const { name, value } = event.target;
    setAccountForm({ ...accountForm, [name]: value });
    setAccountErrors({ ...accountErrors, [name]: "" });
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm({ ...passwordForm, [name]: value });
    setPasswordErrors({ ...passwordErrors, [name]: "" });
  };

  // Used by both forms; returns true if the server saved the changes;
  const saveChanges = async (changes, successMessage) => {
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      const data = await updateMyProfile(changes);
      setUser(data.user);
      setMessage(successMessage);
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const cancelAccountChanges = () => {
    setAccountForm({ username: user.username, email: user.email });
    setAccountErrors({});
    setError("");
    setMessage("");
  };

  const cancelPasswordChanges = () => {
    setPasswordForm(EMPTY_PASSWORD_FORM);
    setPasswordErrors({});
    setError("");
    setMessage("");
  };

  const handleAccountSubmit = async (event) => {
    event.preventDefault();

    // Check on the client first, the server checks again;
    const errors = checkAccountForm(accountForm);
    setAccountErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    await saveChanges(accountForm, "Profile updated.");
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    // Check on the client first, the server checks again (and checks the current password);
    const errors = checkPasswordForm(passwordForm, hasPassword);
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const isSaved = await saveChanges(passwordForm, "Password updated.");
    if (isSaved) {
      setPasswordForm(EMPTY_PASSWORD_FORM);
      setHasPassword(true);
    }
  };

  if (isLoading) {
    return (
      <Container>
        <Loader />
      </Container>
    );
  }

  return (
    <Container>
      <div className={styles.content}>
        <h1>My Profile</h1>

        {error && (
          <Alert variant="error" onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {message && (
          <Alert variant="success" onClose={() => setMessage("")}>
            {message}
          </Alert>
        )}

        <div className={styles.card}>
          <h2>Account</h2>

          <form onSubmit={handleAccountSubmit} noValidate className={styles.form}>
            <FormInput
              label="Username"
              name="username"
              value={accountForm.username}
              onChange={handleAccountChange}
              error={accountErrors.username}
              helperText="3–30 English letters, digits or underscore."
            />
            <FormInput
              label="Email"
              name="email"
              type="email"
              value={accountForm.email}
              onChange={handleAccountChange}
              error={accountErrors.email}
            />
            <div className={styles.actions}>
              <Button type="submit" size="small" disabled={isSaving}>
                Save changes
              </Button>
              <Button variant="secondary" size="small" onClick={cancelAccountChanges}>
                Cancel
              </Button>
            </div>
          </form>

          <hr className={styles.divider} />

          <h2>Password</h2>

          <form onSubmit={handlePasswordSubmit} noValidate className={styles.form}>
            {hasPassword && (
              <FormInput
                label="Current password"
                name="currentPassword"
                type="password"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.currentPassword}
                autoComplete="current-password"
              />
            )}
            <FormInput
              label="New password"
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              error={passwordErrors.newPassword}
              autoComplete="new-password"
              helperText="At least 8 characters with a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_"
            />
            <FormInput
              label="Confirm new password"
              name="newPasswordConfirm"
              type="password"
              value={passwordForm.newPasswordConfirm}
              onChange={handlePasswordChange}
              error={passwordErrors.newPasswordConfirm}
              autoComplete="new-password"
            />
            <div className={styles.actions}>
              <Button type="submit" size="small" disabled={isSaving}>
                Save password
              </Button>
              <Button variant="secondary" size="small" onClick={cancelPasswordChanges}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Container>
  );
};

export default Profile;
