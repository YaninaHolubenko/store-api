import React from "react";
import { Link } from "react-router-dom";
import styles from "./BackLink.module.css";

const BackLink = ({ to, children }) => {
  return (
     // children - the text between <BackLink> and </BackLink>, for example "Back to cart";
    <Link to={to} className={styles.backLink}>
      ← {children}
    </Link>
  );
};

export default BackLink;
