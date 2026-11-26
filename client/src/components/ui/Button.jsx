import React from "react";
import { Link } from "react-router-dom";
import styles from "./Button.module.css";

const Button = ({ to, variant = "primary", size, className = "", children, ...props }) => {
  const sizeClass = size === "small" ? styles.small : "";
  const classNames = `${styles.button} ${styles[variant]} ${sizeClass} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classNames} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classNames} {...props}>
      {children}
    </button>
  );
};

export default Button;
