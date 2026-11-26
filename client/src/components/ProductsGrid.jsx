import React from "react";
import ProductCard from "./ProductCard";
import styles from "./ProductsGrid.module.css";

const ProductsGrid = ({ products, categories }) => {
  return (
    <div className={styles.grid}>
      {products.map((product) => {
        const category = categories.find((item) => item.id === product.category_id);
        return <ProductCard key={product.id} product={product} category={category} />;
      })}
    </div>
  );
};

export default ProductsGrid;
