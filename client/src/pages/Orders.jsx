import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../api";
import Container from "../components/Container";
import OrderCard from "../components/OrderCard";
import Alert from "../components/ui/Alert";
import Loader from "../components/ui/Loader";
import styles from "./Orders.module.css";

// My orders page: list of my orders, newest first;
const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <Container>
      <h1>My Orders</h1>

      {isLoading && <Loader />}
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <div className={styles.message}>
          You have no orders yet. <Link to="/">Go shopping</Link>
        </div>
      )}

      {orders.length > 0 && (
        <div role="list" aria-label="Order list" className={styles.list}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </Container>
  );
};

export default Orders;
