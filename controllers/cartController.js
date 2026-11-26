const Cart = require("../models/cart");
const Product = require("../models/product");

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOrCreateByUser(req.user.id);
    const items = await Cart.getItems(cart.id);
    res.json({ cartId: cart.id, items });
  } catch (error) {
    next(error);
  }
};

const addItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.getById(productId);
    if (!product) {
      return res.status(404).json({ error: `Product #${productId} not found` });
    }

    const cart = await Cart.findOrCreateByUser(req.user.id);
    const existingItem = await Cart.findItemByProduct(cart.id, productId);
    const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

    if (newQuantity > product.stock) {
      return res.status(409).json({ error: `Only ${product.stock} of "${product.name}" in stock` });
    }

    const item = existingItem
      ? await Cart.updateItemQuantity(existingItem.id, newQuantity)
      : await Cart.addItem(cart.id, productId, quantity);

    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    const cartItem = await Cart.findItemForUser(req.params.id, req.user.id);
    if (!cartItem) {
      return res.status(404).json({ error: `Cart item #${req.params.id} not found` });
    }

    if (quantity > cartItem.stock) {
      return res
        .status(409)
        .json({ error: `Only ${cartItem.stock} of "${cartItem.name}" in stock` });
    }

    const item = await Cart.updateItemQuantity(req.params.id, quantity);
    res.json({ item });
  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  try {
    const isRemoved = await Cart.removeItem(req.params.id, req.user.id);

    if (!isRemoved) {
      return res.status(404).json({ error: `Cart item #${req.params.id} not found` });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
};
