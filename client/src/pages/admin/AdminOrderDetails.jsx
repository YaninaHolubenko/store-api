import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrderForAdmin, updateOrderStatus } from "../../api";
import Container from "../../components/Container";
import BackLink from "../../components/BackLink";
import OrderItemsList from "../../components/OrderItemsList";
import Alert from "../../components/ui/Alert";
import Loader from "../../components/ui/Loader";
import { ORDER_STATUSES } from "../../utils/constants";
import { formatDate, formatPrice, formatStatus } from "../../utils/format";
import styles from "./AdminOrderDetails.module.css";

// Admin: one order of any user, with items and status change;
const AdminOrderDetails = () => {
  // Order id from the address /admin/orders/:id;
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await getOrderForAdmin(id);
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

  // Saves the new status and shows it on the page;
  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;
    setError("");
    setMessage("");

    try {
      await updateOrderStatus(order.id, newStatus);
      setOrder({ ...order, status: newStatus });
      setMessage(`Order #${order.id} status changed to ${formatStatus(newStatus)}.`);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <Container>
      <BackLink to="/admin/orders">Back to orders</BackLink>
      <h1>Order #{id}</h1>

      {isLoading && <Loader />}
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert variant="success" onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}

      {order && (
        <>
          <div className={styles.summary}>
            <div className={styles.row}>
              <span className={styles.label}>Status:</span>
              <select value={order.status} onChange={handleStatusChange}>
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.row}>
              <span className={styles.label}>Created:</span>
              <span>{formatDate(order.created_at)}</span>
            </div>

            <div className={styles.row}>
              <span className={styles.label}>Customer:</span>
              <span>
                {order.username} <span className={styles.subText}>({order.email})</span>
              </span>
            </div>

            <div className={styles.row}>
              <span className={styles.label}>Total:</span>
              <strong>{formatPrice(order.total_amount)}</strong>
            </div>
          </div>

          <h2 className={styles.itemsTitle}>Items</h2>

          <OrderItemsList
            items={items}
            backTo={{ path: `/admin/orders/${order.id}`, label: `order #${order.id}` }}
          />
        </>
      )}
    </Container>
  );
};

export default AdminOrderDetails;
