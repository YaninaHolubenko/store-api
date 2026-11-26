import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllOrders, updateOrderStatus } from "../../api";
import Container from "../../components/Container";
import BackLink from "../../components/BackLink";
import Alert from "../../components/ui/Alert";
import Loader from "../../components/ui/Loader";
import SearchInput from "../../components/ui/SearchInput";
import { ORDER_STATUSES } from "../../utils/constants";
import { formatDate, formatPrice, formatStatus } from "../../utils/format";
import styles from "./AdminOrders.module.css";

// Admin: all orders with status filter, user search and status change;
const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Loads orders again when the status filter changes (the server filters by status);
  useEffect(() => {
    const loadOrders = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await getAllOrders(statusFilter);
        setOrders(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [statusFilter]);

  // Saves the new status, then updates only this order in the table;
  const handleStatusChange = async (orderId, newStatus) => {
    setError("");
    setMessage("");

    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(
        orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
      );
      setMessage(`Order #${orderId} status changed to ${formatStatus(newStatus)}.`);
    } catch (error) {
      setError(error.message);
    }
  };

  const search = userSearch.trim().toLowerCase();

  // User search works in the browser on the loaded orders;
  const filteredOrders = orders.filter((order) => {
    return (
      order.username.toLowerCase().includes(search) || order.email.toLowerCase().includes(search)
    );
  });

  return (
    <Container>
      <BackLink to="/admin">Back to dashboard</BackLink>
      <h1>Orders</h1>

      <div className={styles.filters}>
        <label className={styles.filterLabel}>
          Status:
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterLabel}>
          User:
          <SearchInput
            value={userSearch}
            onChange={setUserSearch}
            placeholder="Search by name or email"
            label="Search orders by user"
            className={styles.search}
          />
        </label>
      </div>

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

      {!isLoading && filteredOrders.length === 0 && (
        <div className={styles.message}>No orders found.</div>
      )}

      {!isLoading && filteredOrders.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.headerCell}>Order</th>
                <th className={styles.headerCell}>User</th>
                <th className={styles.headerCell}>Email</th>
                <th className={styles.headerCell}>Created</th>
                <th className={styles.headerCell}>Total</th>
                <th className={styles.headerCell}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className={styles.cell} data-label="Order">
                    <Link to={`/admin/orders/${order.id}`}>#{order.id}</Link>
                  </td>
                  <td className={styles.cell} data-label="User">
                    {order.username}
                  </td>
                  <td className={styles.cell} data-label="Email">
                    {order.email}
                  </td>
                  <td className={styles.cell} data-label="Created">
                    {formatDate(order.created_at)}
                  </td>
                  <td className={styles.cell} data-label="Total">
                    <strong>{formatPrice(order.total_amount)}</strong>
                  </td>
                  <td className={styles.cell} data-label="Status">
                    <select
                      value={order.status}
                      onChange={(event) => handleStatusChange(order.id, event.target.value)}
                      aria-label={`Status of order ${order.id}`}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
};

export default AdminOrders;
