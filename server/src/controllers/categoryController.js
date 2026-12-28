const categoryService = require("../services/categoryService");

const createCategory = async (req, res) => {
  const { name, description } = req.body;
  const category = await categoryService.createCategory({ name, description });

  res.status(201).json({ success: true, category });
};

const getAllCategories = async (req, res) => {
  const categories = await categoryService.getAllCategories();

  res.status(200).json({
    success: true,
    count: categories.length,
    categories,
  });
};

module.exports = {
  createCategory,
  getAllCategories,
};
