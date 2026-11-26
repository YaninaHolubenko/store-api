import React from "react";
import styles from "./SearchInput.module.css";

const SearchInput = ({ value, onChange, placeholder, label, className = "" }) => {
  return (
    <div className={`${styles.wrapper} ${className}`}>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={styles.input}
      />
      {value && (
        <button
          type="button"
          className={styles.clearButton}
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SearchInput;
