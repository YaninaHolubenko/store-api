import React, { useState } from "react";
import ProductImage from "../ProductImage";
import Button from "../ui/Button";
import { formatCategoryName } from "../../utils/format";
import { checkProductForm } from "../../utils/validation";
import styles from "./ProductForm.module.css";

const ProductForm = ({ product, categories, isSaving, onCancel, onSave }) => {
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price ?? "",
    stock: product?.stock ?? "",
    imageUrl: product?.image_url || "",
    categoryId: product?.category_id || "",
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: "" });
  };

  // Adds the red border when the field has an error;
  const getClassName = (baseClass, name) => {
    return fieldErrors[name] ? `${baseClass} ${styles.inputError}` : baseClass;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Check on the client first, the server checks again;
    const errors = checkProductForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    onSave({
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.imageUrl.trim() || null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
    });
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <label className={styles.field}>
        Name
        <input
          className={getClassName(styles.input, "name")}
          name="name"
          value={form.name}
          onChange={handleChange}
        />
        {fieldErrors.name && <span className={styles.error}>{fieldErrors.name}</span>}
      </label>

      <label className={styles.field}>
        Description
        <textarea
          className={getClassName(styles.textarea, "description")}
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
        />
        {fieldErrors.description && <span className={styles.error}>{fieldErrors.description}</span>}
      </label>

      <div className={styles.twoColumns}>
        <label className={styles.field}>
          Price
          <input
            className={getClassName(styles.input, "price")}
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
          />
          {fieldErrors.price && <span className={styles.error}>{fieldErrors.price}</span>}
        </label>

        <label className={styles.field}>
          Stock
          <input
            className={getClassName(styles.input, "stock")}
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
          />
          {fieldErrors.stock && <span className={styles.error}>{fieldErrors.stock}</span>}
        </label>
      </div>

      <label className={styles.field}>
        Image URL
        <input
          className={getClassName(styles.input, "imageUrl")}
          name="imageUrl"
          placeholder="https://… or /products/…"
          value={form.imageUrl}
          onChange={handleChange}
        />
        {fieldErrors.imageUrl && <span className={styles.error}>{fieldErrors.imageUrl}</span>}
      </label>

      <ProductImage
        key={form.imageUrl}
        src={form.imageUrl.trim()}
        alt="Image preview"
        className={styles.preview}
      />

      <label className={styles.field}>
        Category
        <select
          className={styles.select}
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {formatCategoryName(category.name)}
            </option>
          ))}
        </select>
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

export default ProductForm;
