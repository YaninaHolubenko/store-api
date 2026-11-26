import React from "react";
import ProductImage from "./ProductImage";
import Button from "./ui/Button";
import { formatDate, formatPrice } from "../utils/format";
import styles from "./OrderCard.module.css";

const OrderCard = ({ order }) => {
  return (
    <div className={styles.card} role="listitem">
      <div className={styles.left}>
        <div className={styles.thumbnail}>
          <ProductImage
            src={order.preview_image_url}
            alt={order.preview_name || "Order item"}
            className={styles.thumbnailImage}
          />
        </div>

        <div className={styles.main}>
          <div className={styles.title}>
            Order #{order.id}
            {order.preview_name && <span className={styles.subtitle}> • {order.preview_name}</span>}
          </div>

          <div className={styles.meta}>
            <span className={styles.badge}>{order.status}</span>
            <span className={styles.date}>{formatDate(order.created_at)}</span>
          </div>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.amount}>
          <span className={styles.amountLabel}>Total:</span> {formatPrice(order.total_amount)}
        </div>

        <Button to={`/orders/${order.id}`} size="small">
          View details
        </Button>
      </div>
    </div>
  );
};

export default OrderCard;
