import React, { useState, useEffect } from "react";
import { ReactComponent as ChevronIcon } from "../assets/chevron-down.svg";
import { formatCategoryName } from "../utils/format";
import styles from "./CategoriesList.module.css";

const CategoriesList = ({ categories = [], selectedId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [selectedId]);

  const selectedCategory = categories.find((category) => category.id === selectedId);
  let toggleText = "All";
  if (selectedCategory) {
    toggleText = formatCategoryName(selectedCategory.name);
  }

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        aria-label="Choose category"
        aria-expanded={isOpen}
        aria-controls="categories-list"
      >
        {toggleText}
        <ChevronIcon
          className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ""}`}
          aria-hidden="true"
        />
      </button>

      <div id="categories-list" className={`${styles.list} ${isOpen ? styles.listOpen : ""}`}>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={`${styles.item} ${selectedId === null ? styles.active : ""}`}
        >
          All
        </button>

        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`${styles.item} ${selectedId === category.id ? styles.active : ""}`}
          >
            {formatCategoryName(category.name)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoriesList;
