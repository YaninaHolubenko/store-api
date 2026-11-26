import React from "react";
import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import Button from "./ui/Button";
import { formatCategoryName, formatPrice } from "../utils/format";
import styles from "./ProductCard.module.css";

const ProductCard = ({ product, category }) => {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <ProductImage src={product.image_url} alt={product.name} className={styles.image} />
      </div>

      <div className={styles.body}>
        <div className={styles.name}>{product.name}</div>

        <div className={styles.category}>
          {category && (
            <Link to={`/?category=${category.id}`} className={styles.categoryLink}>
              {formatCategoryName(category.name)}
            </Link>
          )}
        </div>

        <p className={styles.description}>{product.description}</p>
        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          {product.stock > 0 ? (
            <span className={styles.stockOk}>In stock: {product.stock}</span>
          ) : (
            <span className={styles.stockOut}>Out of stock</span>
          )}
        </div>

        <Button to={`/product/${product.id}`} className={styles.detailsButton}>
          Details
        </Button>
      </div>
    </div>
  );
};

export default ProductCard;
