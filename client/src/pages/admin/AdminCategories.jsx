import React, { useEffect, useState } from "react";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getProducts,
  updateCategory,
} from "../../api";
import CategoryForm from "../../components/admin/CategoryForm";
import Container from "../../components/Container";
import BackLink from "../../components/BackLink";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Loader from "../../components/ui/Loader";
import SearchInput from "../../components/ui/SearchInput";
import { formatCategoryName } from "../../utils/format";
import styles from "./AdminCategories.module.css";

// Admin: categories table with search, add, rename and delete;
const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // Add/Edit modal: editingCategory is null when adding a new category;
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const categoriesData = await getCategories();
        const productsData = await getProducts();
        setCategories(categoriesData);
        setProducts(productsData);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Number of products in a category (from the loaded products);
  const getProductsCount = (categoryId) => {
    return products.filter((product) => product.category_id === categoryId).length;
  };

  const openCreateForm = () => {
    setError("");
    setMessage("");
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  const openEditForm = (category) => {
    setError("");
    setMessage("");
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCategory(null);
    setError("");
  };

  // Creates or renames the category, then updates the table without reloading;
  const handleSave = async (name) => {
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      if (editingCategory) {
        const updatedCategory = await updateCategory(editingCategory.id, name);
        setCategories(
          categories.map((category) =>
            category.id === updatedCategory.id ? updatedCategory : category
          )
        );
        setMessage(`Category "${formatCategoryName(updatedCategory.name)}" updated.`);
      } else {
        const newCategory = await createCategory(name);
        setCategories([...categories, newCategory]);
        setMessage(`Category "${formatCategoryName(newCategory.name)}" added.`);
      }
      setIsFormOpen(false);
      setEditingCategory(null);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteModal = (category) => {
    setError("");
    setMessage("");
    setCategoryToDelete(category);
  };

  const handleDelete = async () => {
    const category = categoryToDelete;

    setError("");
    setMessage("");
    setIsDeleting(true);
    try {
      await deleteCategory(category.id);
      setCategories(categories.filter((item) => item.id !== category.id));
      setMessage(`Category "${formatCategoryName(category.name)}" deleted.`);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsDeleting(false);
      setCategoryToDelete(null);
    }
  };

  // A category with products cannot be deleted, so the modal shows a message instead;
  const productsCount = categoryToDelete ? getProductsCount(categoryToDelete.id) : 0;
  const productsText = productsCount === 1 ? "1 product" : `${productsCount} products`;

  const search = searchText.trim().toLowerCase();

  const filteredCategories = categories.filter((category) =>
    formatCategoryName(category.name).toLowerCase().includes(search)
  );

  return (
    <Container>
      <BackLink to="/admin">Back to dashboard</BackLink>
      <h1>Categories</h1>

      <div className={styles.filters}>
        <label className={styles.filterLabel}>
          Search:
          <SearchInput
            value={searchText}
            onChange={setSearchText}
            placeholder="Category name"
            label="Search categories"
            className={styles.search}
          />
        </label>

        <Button size="small" onClick={openCreateForm}>
          Add category
        </Button>
      </div>

      {isLoading && <Loader />}
      {!isFormOpen && error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert variant="success" onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {!isLoading && filteredCategories.length === 0 && (
        <div className={styles.message}>No categories found.</div>
      )}

      {!isLoading && filteredCategories.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={`${styles.headerCell} ${styles.nameColumn}`}>Category</th>
                <th className={`${styles.headerCell} ${styles.countColumn}`}>Products</th>
                <th className={styles.headerCell} aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => (
                <tr key={category.id}>
                  <td className={styles.cell}>
                    <strong>{formatCategoryName(category.name)}</strong>
                  </td>
                  <td className={styles.cell} data-label="Products">
                    {getProductsCount(category.id)}
                  </td>
                  <td className={styles.cell}>
                    <div className={styles.rowActions}>
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => openEditForm(category)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="danger"
                        onClick={() => openDeleteModal(category)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isFormOpen && (
        <div className={styles.modal} role="dialog" aria-modal="true">
          <div className={`${styles.modalCard} ${styles.confirmCard}`}>
            <h2>{editingCategory ? "Edit category" : "Add category"}</h2>
            {error && (
              <Alert variant="error" onClose={() => setError("")}>
                {error}
              </Alert>
            )}
            <CategoryForm
              category={editingCategory}
              isSaving={isSaving}
              onCancel={closeForm}
              onSave={handleSave}
            />
          </div>
        </div>
      )}

      {categoryToDelete && productsCount > 0 && (
        <div className={styles.modal} role="dialog" aria-modal="true">
          <div className={`${styles.modalCard} ${styles.confirmCard}`}>
            <h2>Cannot delete category</h2>
            <p>
              "{formatCategoryName(categoryToDelete.name)}" (#{categoryToDelete.id}) has{" "}
              {productsText}, so it cannot be deleted.
            </p>
            <div className={styles.confirmActions}>
              <Button onClick={() => setCategoryToDelete(null)}>OK</Button>
            </div>
          </div>
        </div>
      )}

      {categoryToDelete && productsCount === 0 && (
        <div className={styles.modal} role="dialog" aria-modal="true">
          <div className={`${styles.modalCard} ${styles.confirmCard}`}>
            <h2>Delete category</h2>
            <p>
              Are you sure you want to delete "{formatCategoryName(categoryToDelete.name)}" (#
              {categoryToDelete.id})?
            </p>
            <div className={styles.confirmActions}>
              <Button
                variant="secondary"
                onClick={() => setCategoryToDelete(null)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
};

export default AdminCategories;
