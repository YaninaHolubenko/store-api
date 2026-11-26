import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { getCategories, getProducts } from "../api";
import BackLink from "../components/BackLink";
import CategoriesList from "../components/CategoriesList";
import Container from "../components/Container";
import ProductsGrid from "../components/ProductsGrid";
import Alert from "../components/ui/Alert";
import Loader from "../components/ui/Loader";
import SearchInput from "../components/ui/SearchInput";
import styles from "./Home.module.css";

// Home page: products with category filter and search;
const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // Set when the user came here from a product page by the category link;
  const backToProduct = location.state?.backToProduct;

  // The category is kept in the address (?category=3), so the link can be shared;
  const selectedCategoryId = Number(searchParams.get("category")) || null;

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

  // Changes ?category= in the address and keeps the Back link state;
  const selectCategory = (categoryId) => {
    if (categoryId) {
      setSearchParams({ category: categoryId }, { state: location.state });
    } else {
      setSearchParams({}, { state: location.state });
    }
  };

  const selectedCategory = categories.find((category) => category.id === selectedCategoryId);
  // For example ?category=999 that does not exist;
  const isUnknownCategory = selectedCategoryId && !isLoading && !error && !selectedCategory;

  const search = searchText.trim().toLowerCase();

  // Filtering and search happen here in the browser, not on the server;
  const filteredProducts = products.filter((product) => {
    const isInCategory = !selectedCategory || product.category_id === selectedCategory.id;
    const matchesSearch = product.name.toLowerCase().includes(search);
    return isInCategory && matchesSearch;
  });

  return (
    <Container>
      {backToProduct && (
        <BackLink to={`/product/${backToProduct.id}`}>{`Back to "${backToProduct.name}"`}</BackLink>
      )}

      <div className={styles.layout}>
        <aside>
          <CategoriesList
            categories={categories}
            selectedId={selectedCategory ? selectedCategory.id : null}
            onSelect={selectCategory}
          />
        </aside>

        <div>
          <SearchInput
            value={searchText}
            onChange={setSearchText}
            placeholder="Search products…"
            label="Search products"
            className={styles.search}
          />

          {isLoading && <Loader />}
          {error && (
            <Alert variant="error" onClose={() => setError("")}>
              {error}
            </Alert>
          )}
          {isUnknownCategory && (
            <Alert variant="info">
              {`Category #${selectedCategoryId} does not exist. Showing all products.`}
            </Alert>
          )}

          {!isLoading && !error && filteredProducts.length > 0 && (
            <ProductsGrid products={filteredProducts} categories={categories} />
          )}

          {!isLoading && !error && filteredProducts.length === 0 && (
            <div className={styles.empty}>No products match your filters.</div>
          )}
        </div>
      </div>
    </Container>
  );
};

export default Home;
