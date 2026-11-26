import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BackLink from "../components/BackLink";
import CartItemRow from "../components/CartItemRow";
import Container from "../components/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/format";
import styles from "./Cart.module.css";

// Cart page: items, quantities, subtotal and the link to checkout;
const Cart = () => {
  const { items, count, total, isLoading, error, loadCart, updateItem, removeItem } = useCart();
  // Errors and messages from changing or removing an item;
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");

  // Loads fresh cart data every time the page opens;
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleUpdate = async (itemId, quantity) => {
    setActionError("");
    setMessage("");
    try {
      await updateItem(itemId, quantity);
    } catch (error) {
      setActionError(error.message);
    }
  };

  // Finds the name first, so the message can show it after the item is removed;
  const handleRemove = async (itemId) => {
    const removedItem = items.find((item) => item.id === itemId);
    setActionError("");
    setMessage("");
    try {
      await removeItem(itemId);
      setMessage(`"${removedItem.name}" removed from your cart.`);
    } catch (error) {
      setActionError(error.message);
    }
  };

  // Loader only on the first load, not on every quantity change;
  if (isLoading && items.length === 0) {
    return (
      <Container>
        <Loader />
      </Container>
    );
  }

  return (
    <Container>
      {items.length > 0 && <BackLink to="/">Back to products</BackLink>}
      <h1>Your Cart</h1>

      {error && <Alert variant="error">{error}</Alert>}
      {actionError && (
        <Alert variant="error" onClose={() => setActionError("")}>
          {actionError}
        </Alert>
      )}
      {message && (
        <Alert variant="success" onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {items.length === 0 && (
        <div className={styles.empty}>
          Your cart is empty. <Link to="/">Start shopping</Link>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div role="list" aria-label="Cart items" className={styles.list}>
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdate={handleUpdate}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <div className={styles.totals}>
            <div>
              Items: <strong>{count}</strong>
            </div>
            <div className={styles.subtotal}>
              Subtotal: <strong>{formatPrice(total)}</strong>
            </div>
            <Button to="/checkout">Proceed to Checkout</Button>
          </div>
        </>
      )}
    </Container>
  );
};

export default Cart;
