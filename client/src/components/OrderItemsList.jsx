import React from "react";
import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import { formatPrice } from "../utils/format";
import styles from "./OrderItemsList.module.css";

const OrderItemsList = ({ items, backTo }) => {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <div key={item.id} className={styles.item}>
          <ProductImage src={item.image_url} alt={item.name} className={styles.thumbnail} />

          <div className={styles.info}>
            <Link to={`/product/${item.product_id}`} state={{ backTo }} className={styles.name}>
              {item.name}
            </Link>
            <div className={styles.meta}>
              Quantity: {item.quantity} • Price: {formatPrice(item.price)}
            </div>
          </div>

          <div className={styles.total}>{formatPrice(Number(item.price) * item.quantity)}</div>
        </div>
      ))}
    </div>
  );
};

export default OrderItemsList;
