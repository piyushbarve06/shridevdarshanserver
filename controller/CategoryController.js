const Category = require("../models/categoryModel");

// Get all categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllCategories:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get category by ID
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Category retrieved successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in getCategoryById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new category
const createCategory = async (req, res) => {
  try {
    const { name, nameHindi, description, descriptionHindi, image } = req.body;

    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Category name is required'
      });
    }

    // Check if category with same name already exists
    const existingCategory = await Category.findOne({ name: name.trim() });
    if (existingCategory) {
      return res.status(400).json({
        status: 'error',
        message: 'Category with this name already exists'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newCategory = new Category({
      uid: uid.toString(),
      name: name.trim(),
      nameHindi: nameHindi?.trim() || '',
      description: description?.trim() || '',
      descriptionHindi: descriptionHindi?.trim() || '',
      image: image || '',
      isActive: true
    });

    await newCategory.save();

    return res.status(201).json({
      status: 'success',
      message: 'Category created successfully',
      data: newCategory
    });
  } catch (error) {
    console.error('Error in createCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameHindi, description, descriptionHindi, image, isActive } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    // Check if another category with same name exists (excluding current category)
    if (name && name.trim() !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: name.trim(),
        _id: { $ne: id }
      });
      if (existingCategory) {
        return res.status(400).json({
          status: 'error',
          message: 'Category with this name already exists'
        });
      }
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      {
        name: name?.trim() || category.name,
        nameHindi: nameHindi !== undefined ? (nameHindi?.trim() || '') : category.nameHindi,
        description: description !== undefined ? (description?.trim() || '') : category.description,
        descriptionHindi: descriptionHindi !== undefined ? (descriptionHindi?.trim() || '') : category.descriptionHindi,
        image: image || category.image,
        isActive: isActive !== undefined ? isActive : category.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in updateCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete category (soft delete by setting isActive to false)
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    // Soft delete by setting isActive to false
    await Category.findByIdAndUpdate(id, { isActive: false });

    return res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};