const getStripe = require("../config/stripe");
const Cart = require("../models/cart");
const getCartTotalInPence = require("../utils/getCartTotalInPence");

const CURRENCY = process.env.STRIPE_CURRENCY || "gbp";

// User: creates a Stripe payment for the cart total;
const createPaymentIntent = async (req, res, next) => {
  try {
    // The user's cart: object with its id;
    const cart = await Cart.findOrCreateByUser(req.user.id);
    // Array of products in the cart (name, price, quantity...);
    const items = await Cart.getItems(cart.id);

    if (items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty" });
    }

    // Cart total in pence (Stripe needs the smallest unit: £12.50 = 1250);
    const amount = getCartTotalInPence(items);

    // Tells Stripe the user is going to pay this amount (no money is taken yet);
    const paymentIntent = await getStripe().paymentIntents.create({
      amount,
      currency: CURRENCY,
      // Stripe shows the right payment methods (card and others) by itself;
      automatic_payment_methods: { enabled: true },
      // Our notes on the payment, checked later in completeOrder;
      metadata: {
        userId: String(req.user.id),
        cartId: String(cart.id),
      },
    });

    // clientSecret lets the client page finish this payment;
    res.status(201).json({ clientSecret: paymentIntent.client_secret, amount, currency: CURRENCY });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentIntent,
};
