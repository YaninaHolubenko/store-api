import React, { useEffect, useState } from "react";
import { getUsers } from "../../api";
import Container from "../../components/Container";
import BackLink from "../../components/BackLink";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Loader from "../../components/ui/Loader";
import SearchInput from "../../components/ui/SearchInput";
import { formatDate } from "../../utils/format";
import styles from "./AdminUsers.module.css";

// Admin: users list with live search and pagination;
const AdminUsers = () => {
  const [searchText, setSearchText] = useState("");
  // Pagination: limit = users per page, offset = how many users to skip;
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data = await getUsers(searchText.trim(), limit, offset);
        setUsers(data.users);
        setTotal(data.total);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    // Waits 300 ms after the last key press, so we do not send a request for every letter;
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [searchText, limit, offset]);

  // New search or page size: go back to the first page;
  const handleSearchChange = (text) => {
    setSearchText(text);
    setOffset(0);
  };

  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value));
    setOffset(0);
  };

  // Page number and number of pages for "Page 2 of 5";
  const page = offset / limit + 1;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <Container>
      <BackLink to="/admin">Back to dashboard</BackLink>
      <h1>Users</h1>

      <div className={styles.filters}>
        <label className={styles.filterLabel}>
          Search:
          <SearchInput
            value={searchText}
            onChange={handleSearchChange}
            placeholder="Username or email"
            label="Search users"
            className={styles.search}
          />
        </label>

        <label className={styles.filterLabel}>
          Show:
          <select value={limit} onChange={handleLimitChange}>
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </label>
      </div>

      {isLoading && users.length === 0 && <Loader />}
      {error && (
        <Alert variant="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {!isLoading && !error && users.length === 0 && (
        <div className={styles.message}>No users found.</div>
      )}

      {!error && users.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.headerCell}>ID</th>
                <th className={styles.headerCell}>Username</th>
                <th className={styles.headerCell}>Email</th>
                <th className={styles.headerCell}>Role</th>
                <th className={styles.headerCell}>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className={styles.cell} data-label="ID">
                    {user.id}
                  </td>
                  <td className={styles.cell} data-label="Username">
                    {user.username}
                  </td>
                  <td className={styles.cell} data-label="Email">
                    {user.email}
                  </td>
                  <td
                    className={`${styles.cell} ${user.role === "admin" ? styles.roleAdmin : ""}`}
                    data-label="Role"
                  >
                    {user.role}
                  </td>
                  <td className={styles.cell} data-label="Created">
                    {formatDate(user.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.pagination}>
        <Button
          variant="secondary"
          size="small"
          onClick={() => setOffset(offset - limit)}
          disabled={page <= 1}
        >
          ← Prev
        </Button>
        <span className={styles.paginationInfo}>
          Page {page} of {totalPages} • {total === 1 ? "1 user" : `${total} users`}
        </span>
        <Button
          variant="secondary"
          size="small"
          onClick={() => setOffset(offset + limit)}
          disabled={page >= totalPages}
        >
          Next →
        </Button>
      </div>
    </Container>
  );
};

export default AdminUsers;
