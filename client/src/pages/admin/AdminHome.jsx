import React from "react";
import { Link } from "react-router-dom";
import Container from "../../components/Container";
import styles from "./AdminHome.module.css";

// Admin dashboard: links to the four admin pages;
const AdminHome = () => {
  return (
    <Container>
      <h1>Admin Dashboard</h1>

      <div className={styles.grid}>
        <Link to="/admin/orders" className={styles.card}>
          <div className={styles.cardTitle}>Orders</div>
          <div className={styles.cardText}>View orders and change their status</div>
        </Link>

        <Link to="/admin/products" className={styles.card}>
          <div className={styles.cardTitle}>Products</div>
          <div className={styles.cardText}>Create, edit and delete products</div>
        </Link>

        <Link to="/admin/categories" className={styles.card}>
          <div className={styles.cardTitle}>Categories</div>
          <div className={styles.cardText}>Create, rename and delete categories</div>
        </Link>

        <Link to="/admin/users" className={styles.card}>
          <div className={styles.cardTitle}>Users</div>
          <div className={styles.cardText}>Browse users and roles</div>
        </Link>
      </div>
    </Container>
  );
};

export default AdminHome;
