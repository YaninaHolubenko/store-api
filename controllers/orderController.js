const getStripe = require("../config/stripe");
const Cart = require("../models/cart");
const Order = require("../models/order");
const getCartTotalInPence = require("../utils/getCartTotalInPence");

// User: list of my own orders;
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAllByUser(req.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// User: one of my orders with its items;
const getMyOrder = async (req, res, next) => {
  try {
    // Gets { order, items } or null if the order is not found or belongs to another user;
    const orderWithItems = await Order.findByIdForUser(req.params.id, req.user.id);

    if (!orderWithItems) {
      return res.status(404).json({ error: `Order #${req.params.id} not found` });
    }

    res.json(orderWithItems);
  } catch (error) {
    next(error);
  }
};

// User: checks the Stripe payment and creates an order from the cart;
const completeOrder = async (req, res, next) => {
  try {
    const stripe = getStripe();
    // Gets the payment from Stripe by its id (status, amount, metadata);
    const paymentIntent = await stripe.paymentIntents.retrieve(req.body.paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return res.status(400).json({ error: "Payment is not completed" });
    }

    if (paymentIntent.metadata.userId !== String(req.user.id)) {
      return res.status(403).json({ error: "This payment belongs to another user" });
    }

    if (paymentIntent.metadata.orderId) {
      return res.status(409).json({ error: "This payment has already been used" });
    }

    const cartId = Number(paymentIntent.metadata.cartId);
    // Products in the cart that was paid for;
    const items = await Cart.getItems(cartId);

    if (getCartTotalInPence(items) !== paymentIntent.amount) {
      return res.status(400).json({ error: "Your cart changed after payment" });
    }

    const order = await Cart.checkout(cartId, req.user.id);

    await stripe.paymentIntents.update(paymentIntent.id, {
      metadata: { orderId: String(order.id) },
    });

    res.status(201).json(order);
  } catch (error) {
    if (error.type === "StripeInvalidRequestError") {
      return res.status(400).json({ error: `Payment "${req.body.paymentIntentId}" not found` });
    }
    next(error);
  }
};

// Admin: list of all users' orders (can filter by status);
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll(req.query.status);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// Admin: any order with its items;
const getOrder = async (req, res, next) => {
  try {
    const orderWithItems = await Order.findById(req.params.id);

    if (!orderWithItems) {
      return res.status(404).json({ error: `Order #${req.params.id} not found` });
    }

    res.json(orderWithItems);
  } catch (error) {
    next(error);
  }
};

// Admin: changes the order status;
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.updateStatus(req.params.id, req.body.status);

    if (!order) {
      return res.status(404).json({ error: `Order #${req.params.id} not found` });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// Admin: deletes an order;
const deleteOrder = async (req, res, next) => {
  try {
    const isDeleted = await Order.remove(req.params.id);

    if (!isDeleted) {
      return res.status(404).json({ error: `Order #${req.params.id} not found` });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyOrders,
  getMyOrder,
  completeOrder,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
};
