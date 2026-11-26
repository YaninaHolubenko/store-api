import React from "react";
import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import QuantitySelector from "./QuantitySelector";
import Button from "./ui/Button";
import { formatPrice } from "../utils/format";
import styles from "./CartItemRow.module.css";

const CartItemRow = ({ item, onRemove, onUpdate }) => {
  const { id, name, quantity } = item;
  const lineTotal = Number(item.price) * quantity;

  return (
    <div className={styles.row} role="listitem">
      <Link
        to={`/product/${item.product_id}`}
        state={{ backTo: { path: "/cart", label: "cart" } }}
        aria-label={`View details for ${name}`}
        className={styles.imageLink}
      >
        <ProductImage src={item.image_url} alt={name} className={styles.image} />
      </Link>

      <Link
        to={`/product/${item.product_id}`}
        state={{ backTo: { path: "/cart", label: "cart" } }}
        className={styles.name}
      >
        {name}
      </Link>

      <div>{formatPrice(item.price)}</div>

      <div className={styles.quantity}>
        <QuantitySelector
          value={quantity}
          max={item.stock}
          onChange={(newQuantity) => onUpdate(id, newQuantity)}
        />
      </div>

      <div className={styles.totalAndAction}>
        <div className={styles.lineTotal}>{formatPrice(lineTotal)}</div>
        <Button variant="danger" size="small" onClick={() => onRemove(id)}>
          Remove
        </Button>
      </div>
    </div>
  );
};

export default CartItemRow;
