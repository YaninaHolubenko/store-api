import React, { useState } from "react";
import { SERVER_ERROR_MESSAGE } from "../../api";
import styles from "./Alert.module.css";

const Alert = ({ variant = "info", children, onClose }) => {
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed || children === SERVER_ERROR_MESSAGE) {
    return null;
  }

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setIsClosed(true);
    }
  };

  const role = variant === "error" ? "alert" : "status";

  return (
    <div className={`${styles.alert} ${styles[variant]}`} role={role}>
      <span>{children}</span>
      <button
        type="button"
        className={styles.closeButton}
        onClick={handleClose}
        aria-label="Close message"
      >
        ×
      </button>
    </div>
  );
};

export default Alert;
