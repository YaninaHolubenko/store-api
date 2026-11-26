import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMyOrder } from "../api";
import BackLink from "../components/BackLink";
import Container from "../components/Container";
import OrderItemsList from "../components/OrderItemsList";
import OrderProgress from "../components/OrderProgress";
import Alert from "../components/ui/Alert";
import Loader from "../components/ui/Loader";
import { formatDate, formatPrice } from "../utils/format";
import styles from "./OrderDetails.module.css";

// One of my orders: status, total and items;
const OrderDetails = () => {
  // Order id from the address /orders/:id;
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await getMyOrder(id);
        setOrder(data.order);
        setItems(data.items);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  // Total number of items;
  let itemsCount = 0;
  items.forEach((item) => {
    itemsCount += item.quantity;
  });

  return (
    <Container>
      <BackLink to="/orders">Back to orders</BackLink>

      {isLoading && <Loader />}
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {order && (
        <>
          <h1>Order #{order.id}</h1>
          <p className={styles.info}>
            Placed on {formatDate(order.created_at)} • Total:{" "}
            <strong>{formatPrice(order.total_amount)}</strong>
          </p>

          <OrderProgress status={order.status} />

          <h2>Items ({itemsCount})</h2>
          {/* backTo: product pages show a link back to this order */}
          <OrderItemsList
            items={items}
            backTo={{ path: `/orders/${order.id}`, label: `order #${order.id}` }}
          />
        </>
      )}
    </Container>
  );
};

export default OrderDetails;
