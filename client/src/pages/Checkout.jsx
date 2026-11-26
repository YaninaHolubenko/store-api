import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { completeOrder } from "../api";
import BackLink from "../components/BackLink";
import OrderSummary from "../components/checkout/OrderSummary";
import StripePayment from "../components/checkout/StripePayment";
import Container from "../components/Container";
import Alert from "../components/ui/Alert";
import Loader from "../components/ui/Loader";
import { useCart } from "../contexts/CartContext";
import styles from "./Checkout.module.css";

// Checkout page: order summary and Stripe payment;
const Checkout = () => {
  const navigate = useNavigate();
  const { items, total, isLoading, error, loadCart } = useCart();
  const [orderError, setOrderError] = useState("");

  // Loads fresh cart data, so the total is up to date;
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // After a successful payment: create the order, empty the cart, open My Orders;
  const handlePaymentSuccess = async (paymentIntentId) => {
    setOrderError("");
    try {
      await completeOrder(paymentIntentId);
      await loadCart();
      navigate("/orders", { replace: true });
    } catch (error) {
      setOrderError(error.message);
    }
  };

  if (isLoading && items.length === 0) {
    return (
      <Container>
        <Loader />
      </Container>
    );
  }

  return (
    <Container>
      <BackLink to="/cart">Back to cart</BackLink>
      <h1>Checkout</h1>

      {error && <Alert variant="error">{error}</Alert>}
      {orderError && (
        <Alert variant="error" onClose={() => setOrderError("")}>
          {orderError}
        </Alert>
      )}

      {items.length === 0 && (
        <div className={styles.empty}>
          Your cart is empty. <Link to="/">Go shopping</Link>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.grid}>
          <OrderSummary items={items} total={total} />

          <section className={styles.paymentCard} aria-label="Payment">
            <h2>Payment</h2>
            <StripePayment onSuccess={handlePaymentSuccess} />
          </section>
        </div>
      )}
    </Container>
  );
};

export default Checkout;
