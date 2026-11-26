export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3000";

export const SERVER_ERROR_MESSAGE =
  "Cannot connect to the server. Please check your connection and try again.";

// Tells ConnectionNotice if the server is online (true) or offline (false);
const sendServerStatus = (isServerAvailable) => {
  window.dispatchEvent(new CustomEvent("server-status", { detail: isServerAvailable }));
};

// Sends a request to the API and returns the JSON answer or throws an error;
const request = async (path, options = {}) => {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      // Sends the session cookie with every request;
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    // No answer at all: the server is offline or there is no internet;
    sendServerStatus(false);
    throw new Error(SERVER_ERROR_MESSAGE);
  }

  sendServerStatus(true);

  // 204 - success with no body (for example after DELETE);
  if (response.status === 204) {
    return null;
  }

  // Some answers have no JSON, then data stays empty;
  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  // Throw an error with the server message;
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
};

// For POST, PUT and PATCH: sends the body as JSON;
const sendJson = (path, method, body) => {
  return request(path, { method, body: JSON.stringify(body) });
};

// Auth;
export const register = (username, email, password) => {
  return sendJson("/auth/register", "POST", { username, email, password });
};

export const login = (username, password) => {
  return sendJson("/auth/login", "POST", { username, password });
};

export const logout = () => request("/auth/logout", { method: "POST" });
export const getSession = () => request("/auth/session");

// Products;
export const getProducts = () => request("/products");
export const getProduct = (id) => request(`/products/${id}`);

// Admin: products;
export const createProduct = (product) => sendJson("/products", "POST", product);
export const updateProduct = (id, product) => sendJson(`/products/${id}`, "PUT", product);
export const getProductOrdersCount = (id) => request(`/products/${id}/orders-count`);
export const deleteProduct = (id) => request(`/products/${id}`, { method: "DELETE" });

// Categories;
export const getCategories = () => request("/categories");

// Admin: categories;
export const createCategory = (name) => sendJson("/categories", "POST", { name });
export const updateCategory = (id, name) => sendJson(`/categories/${id}`, "PUT", { name });
export const deleteCategory = (id) => request(`/categories/${id}`, { method: "DELETE" });

// Cart;
export const getCart = () => request("/cart");

export const addToCart = (productId, quantity) => {
  return sendJson("/cart/items", "POST", { productId, quantity });
};

export const updateCartItem = (itemId, quantity) => {
  return sendJson(`/cart/items/${itemId}`, "PATCH", { quantity });
};

export const removeCartItem = (itemId) => request(`/cart/items/${itemId}`, { method: "DELETE" });

// Payment and orders;
export const createPaymentIntent = () => request("/payments/create-intent", { method: "POST" });

export const completeOrder = (paymentIntentId) => {
  return sendJson("/orders/complete", "POST", { paymentIntentId });
};

export const getMyOrders = () => request("/orders");
export const getMyOrder = (id) => request(`/orders/${id}`);

// Admin: orders;
export const getAllOrders = (status) => {
  const query = status ? `?status=${status}` : "";
  return request(`/orders/admin${query}`);
};

export const getOrderForAdmin = (id) => request(`/orders/admin/${id}`);
export const updateOrderStatus = (id, status) => sendJson(`/orders/${id}`, "PATCH", { status });
export const deleteOrder = (id) => request(`/orders/${id}`, { method: "DELETE" });

// Profile;
export const getMyProfile = () => request("/users/me");
export const updateMyProfile = (changes) => sendJson("/users/me", "PATCH", changes);

// Admin: users with search and pagination;
export const getUsers = (search, limit, offset) => {
  const query = new URLSearchParams({ search, limit, offset });
  return request(`/users?${query}`);
};
