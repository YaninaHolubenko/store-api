import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getCategories, getProduct } from "../api";
import BackLink from "../components/BackLink";
import Container from "../components/Container";
import ProductImage from "../components/ProductImage";
import QuantitySelector from "../components/QuantitySelector";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { formatCategoryName, formatPrice } from "../utils/format";
import styles from "./ProductDetails.module.css";

// Product page: details, stock and Add to cart;
const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  // Where the Back link goes: cart, an order, or products by default;
  const backTo = location.state?.backTo || { path: "/", label: "products" };
  const { isAuth } = useAuth();
  const { items, addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      setIsLoading(true);

      try {
        const productData = await getProduct(id);
        const categoriesData = await getCategories();
        setProduct(productData);
        setCategories(categoriesData);
        setQuantity(1);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  if (isLoading) {
    return (
      <Container>
        <Loader />
      </Container>
    );
  }

  if (!product) {
    return (
      <Container>
        <BackLink to={backTo.path}>{`Back to ${backTo.label}`}</BackLink>
        <Alert variant="error">{error}</Alert>
      </Container>
    );
  }

  // How many more the user can add: stock minus what is already in the cart;
  const cartItem = items.find((item) => item.product_id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const availableToAdd = product.stock - quantityInCart;
  const isOutOfStock = availableToAdd <= 0;

  let stockText = `In stock: ${product.stock}`;
  if (product.stock <= 0) {
    stockText = "Out of stock";
  } else if (isOutOfStock) {
    stockText = "All items in stock are already in your cart";
  }
  const category = categories.find((item) => item.id === product.category_id);

  // Category link shows "Back to product" on Home, but not when we came from the cart or an order;
  let categoryLinkState = { backToProduct: { id: product.id, name: product.name } };
  if (location.state?.backTo) {
    categoryLinkState = null;
  }

  const handleAddToCart = async () => {
    setError("");
    setMessage("");

    // Guest: open Login with a message, then come back to this product;
    if (!isAuth) {
      navigate("/login", {
        state: {
          from: location.pathname,
          message: `Please log in or register to add "${product.name}" to your cart.`,
        },
      });
      return;
    }

    setIsAdding(true);
    try {
      await addItem(product.id, quantity);
      setMessage(`Added ${quantity} × "${product.name}" to cart ✓`);
      setQuantity(1);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Container>
      <BackLink to={backTo.path}>{`Back to ${backTo.label}`}</BackLink>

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

      <div className={styles.grid}>
        <div>
          <ProductImage src={product.image_url} alt={product.name} className={styles.image} />
        </div>

        <div>
          <h1>{product.name}</h1>

          {category && (
            <div className={styles.category}>
              Category:{" "}
              <Link to={`/?category=${category.id}`} state={categoryLinkState}>
                {formatCategoryName(category.name)}
              </Link>
            </div>
          )}

          <div className={styles.price}>{formatPrice(product.price)}</div>

          <div className={isOutOfStock ? styles.stockOut : styles.stockOk}>{stockText}</div>

          <p className={styles.description}>{product.description}</p>

          <div className={styles.quantityRow}>
            <span className={styles.quantityLabel}>Quantity</span>
            <QuantitySelector
              value={quantity}
              max={Math.max(availableToAdd, 1)}
              onChange={setQuantity}
              disabled={isAdding || isOutOfStock}
            />
            <Button onClick={handleAddToCart} disabled={isAdding || isOutOfStock}>
              {isAdding ? "Adding…" : "Add to cart"}
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default ProductDetails;
