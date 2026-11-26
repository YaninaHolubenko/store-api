import React, { useState } from "react";
import Button from "../ui/Button";
import { checkCategoryName } from "../../utils/validation";
import styles from "./CategoryForm.module.css";

const CategoryForm = ({ category, isSaving, onCancel, onSave }) => {
  const [name, setName] = useState(category?.name || "");
  const [nameError, setNameError] = useState("");

  const handleChange = (event) => {
    setName(event.target.value);
    setNameError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Check on the client first, the server checks again;
    const error = checkCategoryName(name);
    setNameError(error);
    if (error) {
      return;
    }

    onSave(name.trim());
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <label className={styles.field}>
        Name
        <input
          className={nameError ? `${styles.input} ${styles.inputError}` : styles.input}
          name="name"
          value={name}
          onChange={handleChange}
        />
        {nameError && <span className={styles.error}>{nameError}</span>}
      </label>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;
