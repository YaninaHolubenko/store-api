import React from "react";
import { formatPrice } from "../../utils/format";
import styles from "./OrderSummary.module.css";

const OrderSummary = ({ items, total }) => {
  return (
    <section className={styles.card} aria-label="Order summary">
      <h2>Order Summary</h2>

      {items.map((item) => (
        <div key={item.id} className={styles.line}>
          <span>
            {item.name} × {item.quantity}
          </span>
          <span>{formatPrice(Number(item.price) * item.quantity)}</span>
        </div>
      ))}

      <div className={styles.totalLine}>
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>
    </section>
  );
};

export default OrderSummary;
