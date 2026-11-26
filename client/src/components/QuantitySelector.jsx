import React from "react";
import styles from "./QuantitySelector.module.css";

const QuantitySelector = ({ value, max, onChange, disabled = false }) => {
  const handleDecrease = () => {
    if (value > 1) {
      onChange(value - 1);
    }
  };

  const handleIncrease = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const handleChange = (event) => {
    const newValue = parseInt(event.target.value, 10);
    if (newValue >= 1 && newValue <= max) {
      onChange(newValue);
    }
  };

  return (
    <div className={styles.quantitySelector}>
      <button
        type="button"
        className={styles.button}
        onClick={handleDecrease}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
      >
        -
      </button>
      <input
        type="number"
        className={styles.input}
        min={1}
        max={max}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-label="Quantity"
      />
      <button
        type="button"
        className={styles.button}
        onClick={handleIncrease}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
};

export default QuantitySelector;
