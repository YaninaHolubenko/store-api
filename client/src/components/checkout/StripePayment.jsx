import React, { useEffect, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { createPaymentIntent } from "../../api";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import Loader from "../ui/Loader";
import styles from "./StripePayment.module.css";

// Public Stripe key from client/.env (safe to show in the browser);
const STRIPE_KEY = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
// Loads Stripe once; null if the key is missing;
const stripePromise = STRIPE_KEY ? loadStripe(STRIPE_KEY) : null;

// Card form and the Pay button; must be inside <Elements>;
const PaymentForm = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setIsPaying(true);
    setError("");

    // Sends the card to Stripe; redirect only if the payment method needs it;
    const result = await stripe.confirmPayment({ elements, redirect: "if_required" });

    if (result.error) {
      // Card and form errors are already shown inside the Stripe form;
      const isShownByStripe =
        result.error.type === "card_error" || result.error.type === "validation_error";
      if (!isShownByStripe) {
        setError(result.error.message);
      }
    } else if (result.paymentIntent.status === "succeeded") {
      // Paid: Checkout creates the order on our server;
      await onSuccess(result.paymentIntent.id);
    } else {
      setError(`Payment status: ${result.paymentIntent.status}`);
    }

    setIsPaying(false);
  };

  return (
    <div className={styles.form}>
      {/* Stripe card form (number, date, CVC) */}
      <PaymentElement />
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      <Button onClick={handlePay} disabled={!stripe || isPaying}>
        {isPaying ? "Processing…" : "Pay now"}
      </Button>
    </div>
  );
};

// Asks our server for a payment, then shows the Stripe form;
const StripePayment = ({ onSuccess }) => {
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const preparePayment = async () => {
      try {
        // clientSecret links this form to the payment created on the server;
        const data = await createPaymentIntent();
        setClientSecret(data.clientSecret);
      } catch (error) {
        setError(error.message);
      }
    };

    preparePayment();
  }, []);

  if (!stripePromise) {
    return <div className={styles.hint}>Payment is not available: the Stripe key is missing.</div>;
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  if (!clientSecret) {
    return <Loader text="Preparing payment…" />;
  }

  return (
    // Elements gives the Stripe form access to this payment;
    <Elements stripe={stripePromise} options={{ clientSecret, locale: "en" }}>
      <PaymentForm onSuccess={onSuccess} />
    </Elements>
  );
};

export default StripePayment;
