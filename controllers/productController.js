const Product = require("../models/product");
const Category = require("../models/category");

const getProducts = async (req, res, next) => {
  try {
    const categoryId = Number(req.query.categoryId);

    if (req.query.categoryId && (!Number.isInteger(categoryId) || categoryId < 1)) {
      return res.status(400).json({ error: "categoryId must be a positive number" });
    }

    const products = req.query.categoryId
      ? await Product.getAllByCategory(categoryId)
      : await Product.getAll();

    res.json(products);
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.getById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: `Product #${req.params.id} not found` });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

const categoryExists = async (categoryId) => {
  if (!categoryId) {
    return true;
  }
  const category = await Category.getById(categoryId);
  return category !== null;
};

const createProduct = async (req, res, next) => {
  try {
    if (!(await categoryExists(req.body.categoryId))) {
      return res.status(400).json({ error: `Category #${req.body.categoryId} not found` });
    }

    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    if (!(await categoryExists(req.body.categoryId))) {
      return res.status(400).json({ error: `Category #${req.body.categoryId} not found` });
    }

    const product = await Product.update(req.params.id, req.body);

    if (!product) {
      return res.status(404).json({ error: `Product #${req.params.id} not found` });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

const getProductOrdersCount = async (req, res, next) => {
  try {
    const product = await Product.getById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: `Product #${req.params.id} not found` });
    }

    const ordersCount = await Product.countOrders(req.params.id);
    res.json({ ordersCount });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.getById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: `Product #${req.params.id} not found` });
    }

    const ordersCount = await Product.countOrders(req.params.id);

    if (ordersCount > 0) {
      const ordersText = ordersCount === 1 ? "1 order" : `${ordersCount} orders`;
      return res
        .status(409)
        .json({ error: `"${product.name}" is in ${ordersText}, so it cannot be deleted` });
    }

    await Product.remove(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  getProductOrdersCount,
  deleteProduct,
};
