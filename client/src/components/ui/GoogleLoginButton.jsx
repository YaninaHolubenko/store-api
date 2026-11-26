import React from "react";
import { API_URL } from "../../api";
import googleIcon from "../../assets/google.svg";
import styles from "./GoogleLoginButton.module.css";

const GoogleLoginButton = ({ from }) => {
  // Google login leaves our site, so React forgets the page;
  // save it in sessionStorage, AfterGoogleLogin.jsx reads it after login;
  const savePageForReturn = () => {
    sessionStorage.setItem("pageAfterGoogleLogin", from);
  };

  return (
    <a href={`${API_URL}/auth/google`} className={styles.googleButton} onClick={savePageForReturn}>
      <img src={googleIcon} alt="" width="18" height="18" />
      Continue with Google
    </a>
  );
};

export default GoogleLoginButton;
