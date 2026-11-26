import React, { useState } from "react";
import eyeIcon from "../../assets/eye.svg";
import eyeOffIcon from "../../assets/eye-off.svg";
import styles from "./FormInput.module.css";

const FormInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  helperText,
  placeholder,
  autoComplete,
  disabled = false,
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && isPasswordVisible ? "text" : type;
  const inputClass = error ? `${styles.input} ${styles.inputError}` : styles.input;

  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
      </label>

      <div className={styles.inputWrapper}>
        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className={inputClass}
        />

        {isPassword && (
          <button
            type="button"
            className={styles.eyeButton}
            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          >
            <img src={isPasswordVisible ? eyeOffIcon : eyeIcon} alt="" width="18" height="18" />
          </button>
        )}
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {!error && helperText && <div className={styles.helper}>{helperText}</div>}
    </div>
  );
};

export default FormInput;
