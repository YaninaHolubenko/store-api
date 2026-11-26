const Category = require("../models/category");

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.getAll();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body.name);
    res.status(201).json(category);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: `Category "${req.body.name}" already exists` });
    }
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.update(req.params.id, req.body.name);

    if (!category) {
      return res.status(404).json({ error: `Category #${req.params.id} not found` });
    }

    res.json(category);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: `Category "${req.body.name}" already exists` });
    }
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.getById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: `Category #${req.params.id} not found` });
    }

    const productsCount = await Category.countProducts(req.params.id);

    if (productsCount > 0) {
      const productsText = productsCount === 1 ? "1 product" : `${productsCount} products`;
      return res
        .status(409)
        .json({
          error: `Category "${category.name}" has ${productsText}, so it cannot be deleted`,
        });
    }

    await Category.remove(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
