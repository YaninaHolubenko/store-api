import React, { useEffect, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProductOrdersCount,
  getProducts,
  updateProduct,
} from "../../api";
import ProductForm from "../../components/admin/ProductForm";
import Container from "../../components/Container";
import BackLink from "../../components/BackLink";
import ProductImage from "../../components/ProductImage";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Loader from "../../components/ui/Loader";
import SearchInput from "../../components/ui/SearchInput";
import { useCart } from "../../contexts/CartContext";
import { formatCategoryName, formatPrice } from "../../utils/format";
import styles from "./AdminProducts.module.css";

// Admin: products table with filter, search, add, edit and delete;
const AdminProducts = () => {
  // Used to refresh the cart after a product is deleted (it is removed from carts);
  const { loadCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // Add/Edit modal: editingProduct is null when adding a new product;
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const productsData = await getProducts();
        const categoriesData = await getCategories();
        setProducts(productsData);
        setCategories(categoriesData);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const openCreateForm = () => {
    setError("");
    setMessage("");
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEditForm = (product) => {
    setError("");
    setMessage("");
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
    setError("");
  };

  // Creates or updates the product, then updates the table without reloading;
  const handleSave = async (productData) => {
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      if (editingProduct) {
        const updatedProduct = await updateProduct(editingProduct.id, productData);
        setProducts(
          products.map((product) => (product.id === updatedProduct.id ? updatedProduct : product))
        );
        setMessage(`Product "${updatedProduct.name}" updated.`);
      } else {
        const newProduct = await createProduct(productData);
        setProducts([newProduct, ...products]);
        setMessage(`Product "${newProduct.name}" added.`);
      }
      closeForm();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Asks the server how many orders have this product: 0 = can delete, more = cannot;
  const openDeleteModal = async (product) => {
    setError("");
    setMessage("");
    try {
      const data = await getProductOrdersCount(product.id);
      setProductToDelete({ ...product, ordersCount: data.ordersCount });
    } catch (error) {
      setError(error.message);
    }
  };

  const handleDelete = async () => {
    const product = productToDelete;

    setError("");
    setMessage("");
    setIsDeleting(true);
    try {
      await deleteProduct(product.id);
      setProducts(products.filter((item) => item.id !== product.id));
      setMessage(`Product "${product.name}" deleted.`);
      loadCart();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsDeleting(false);
      setProductToDelete(null);
    }
  };

  // Category name for the table, or a dash if the product has no category;
  const getCategoryName = (categoryId) => {
    const category = categories.find((item) => item.id === categoryId);
    return category ? formatCategoryName(category.name) : "—";
  };

  const ordersCount = productToDelete ? productToDelete.ordersCount : 0;
  const ordersText = ordersCount === 1 ? "1 order" : `${ordersCount} orders`;

  const search = searchText.trim().toLowerCase();

  // Filter and search work in the browser on the loaded products;
  const filteredProducts = products.filter((product) => {
    const isInCategory = !categoryFilter || product.category_id === Number(categoryFilter);
    const matchesSearch = product.name.toLowerCase().includes(search);
    return isInCategory && matchesSearch;
  });

  return (
    <Container>
      <BackLink to="/admin">Back to dashboard</BackLink>
      <h1>Products</h1>

      <div className={styles.filters}>
        <label className={styles.filterLabel}>
          Category:
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {formatCategoryName(category.name)}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterLabel}>
          Search:
          <SearchInput
            value={searchText}
            onChange={setSearchText}
            placeholder="Product name"
            label="Search products"
            className={styles.search}
          />
        </label>

        <Button size="small" onClick={openCreateForm}>
          Add product
        </Button>
      </div>

      {isLoading && <Loader />}
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert variant="success" onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {!isLoading && filteredProducts.length === 0 && (
        <div className={styles.message}>No products found.</div>
      )}

      {!isLoading && filteredProducts.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.headerCell}>Product</th>
                <th className={styles.headerCell}>Price</th>
                <th className={styles.headerCell}>Stock</th>
                <th className={styles.headerCell}>Category</th>
                <th className={styles.headerCell} aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className={styles.cell}>
                    <div className={styles.productCell}>
                      <ProductImage
                        src={product.image_url}
                        alt={product.name}
                        className={styles.thumbnail}
                      />
                      <span className={styles.productName}>{product.name}</span>
                    </div>
                  </td>
                  <td className={styles.cell} data-label="Price">
                    <strong>{formatPrice(product.price)}</strong>
                  </td>
                  <td className={styles.cell} data-label="Stock">
                    {product.stock}
                  </td>
                  <td className={styles.cell} data-label="Category">
                    {getCategoryName(product.category_id)}
                  </td>
                  <td className={styles.cell}>
                    <div className={styles.rowActions}>
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => openEditForm(product)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="danger"
                        onClick={() => openDeleteModal(product)}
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
          <div className={styles.modalCard}>
            <h2>{editingProduct ? "Edit product" : "Add product"}</h2>
            {error && (
              <Alert variant="error" onClose={() => setError("")}>
                {error}
              </Alert>
            )}
            <ProductForm
              product={editingProduct}
              categories={categories}
              isSaving={isSaving}
              onCancel={closeForm}
              onSave={handleSave}
            />
          </div>
        </div>
      )}

      {productToDelete && ordersCount > 0 && (
        <div className={styles.modal} role="dialog" aria-modal="true">
          <div className={`${styles.modalCard} ${styles.confirmCard}`}>
            <h2>Cannot delete product</h2>
            <p>
              "{productToDelete.name}" (#{productToDelete.id}) is in {ordersText}, so it cannot be
              deleted.
            </p>
            <div className={styles.confirmActions}>
              <Button onClick={() => setProductToDelete(null)}>OK</Button>
            </div>
          </div>
        </div>
      )}

      {productToDelete && ordersCount === 0 && (
        <div className={styles.modal} role="dialog" aria-modal="true">
          <div className={`${styles.modalCard} ${styles.confirmCard}`}>
            <h2>Delete product</h2>
            <p>
              Are you sure you want to delete "{productToDelete.name}" (#{productToDelete.id})?
            </p>
            <div className={styles.confirmActions}>
              <Button
                variant="secondary"
                onClick={() => setProductToDelete(null)}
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

export default AdminProducts;
