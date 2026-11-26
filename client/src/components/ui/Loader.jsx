import React from "react";
import styles from "./Loader.module.css";

const Loader = ({ text = "Loading…" }) => {
  return (
    <div className={styles.loader} role="status">
      <div className={styles.spinner} />
      <span className={styles.text}>{text}</span>
    </div>
  );
};

export default Loader;
