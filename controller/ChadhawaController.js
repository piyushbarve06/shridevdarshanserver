const { Chadhawa, ChadhawaCategory } = require('../models/chadhawaModel');
const mongoose = require('mongoose');

// Chadhawa Category Controllers
const chaddhawaCategoryController = {
  // Get all categories
  async getAllCategories(req, res) {
    try {
      const { isActive } = req.query;
      const filter = {};
      
      if (isActive !== undefined) {
        filter.isActive = isActive === 'true';
      }

      const categories = await ChadhawaCategory.find(filter).sort({ createdAt: -1 });
      res.status(200).json({
        success: true,
        message: 'Categories retrieved successfully',
        data: categories
      });
    } catch (error) {
      console.error('Error getting categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get categories',
        error: error.message
      });
    }
  },

  // Get category by ID
  async getCategoryById(req, res) {
    try {
      const category = await ChadhawaCategory.findById(req.params.id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      res.status(200).json({
        success: true,
        data: category
      });
    } catch (error) {
      console.error('Error getting category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get category',
        error: error.message
      });
    }
  },

  // Create new category
  async createCategory(req, res) {
    try {
      const { nameEnglish, nameHindi, image } = req.body;

      // Validation
      if (!nameEnglish || !nameHindi) {
        return res.status(400).json({
          success: false,
          message: 'nameEnglish and nameHindi are required'
        });
      }

      // Check if category already exists
      const existingCategory = await ChadhawaCategory.findOne({
        $or: [
          { nameEnglish: { $regex: new RegExp(`^${nameEnglish}$`, 'i') } },
          { nameHindi: { $regex: new RegExp(`^${nameHindi}$`, 'i') } }
        ]
      });

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }

      const newCategory = new ChadhawaCategory({
        nameEnglish,
        nameHindi,
        image
      });

      const savedCategory = await newCategory.save();
      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: savedCategory
      });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create category',
        error: error.message
      });
    }
  },

  // Update category
  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if category exists
      const existingCategory = await ChadhawaCategory.findById(id);
      if (!existingCategory) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check for duplicate names (excluding current category)
      if (updateData.nameEnglish || updateData.nameHindi) {
        const duplicateCategory = await ChadhawaCategory.findOne({
          _id: { $ne: id },
          $or: [
            ...(updateData.nameEnglish ? [{ nameEnglish: { $regex: new RegExp(`^${updateData.nameEnglish}$`, 'i') } }] : []),
            ...(updateData.nameHindi ? [{ nameHindi: { $regex: new RegExp(`^${updateData.nameHindi}$`, 'i') } }] : [])
          ]
        });

        if (duplicateCategory) {
          return res.status(409).json({
            success: false,
            message: 'Category with this name already exists'
          });
        }
      }

      const updatedCategory = await ChadhawaCategory.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: updatedCategory
      });
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update category',
        error: error.message
      });
    }
  },

  // Delete category
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;

      // Check if category exists
      const category = await ChadhawaCategory.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if category has associated Chadhawa items
      const chadhawaCount = await Chadhawa.countDocuments({ categoryId: id });
      if (chadhawaCount > 0) {
        return res.status(409).json({
          success: false,
          message: `Cannot delete category. ${chadhawaCount} Chadhawa items are using this category.`,
          conflictData: { chadhawaCount }
        });
      }

      await ChadhawaCategory.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete category',
        error: error.message
      });
    }
  },

  // Toggle category active/inactive
  async toggleCategoryActive(req, res) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const category = await ChadhawaCategory.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      category.isActive = isActive;
      await category.save();

      res.status(200).json({
        success: true,
        message: 'Category status updated successfully',
        data: category
      });
    } catch (error) {
      console.error('Error toggling category status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle category status',
        error: error.message
      });
    }
  }
};

// Chadhawa Controllers
const chadhawaController = {
  // Get all Chadhawa items
  async getAllChadhawa(req, res) {
    try {
      const { 
        page = 1, 
        limit = 10, 
        categoryId, 
        isActive,
        search 
      } = req.query;

      const filter = {};
      
      if (categoryId) {
        // Check if categoryId is a valid MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
          });
        }
        filter.categoryId = categoryId;
      }
      
      if (isActive !== undefined) {
        filter.isActive = isActive === 'true';
      }

      const categories = req.query.categories
      ? req.query.categories.split(",")
      : [];

      const minPrice = req.query.minPrice ? parseInt(req.query.minPrice) : null;
      const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice) : null;
      
      if (search) {
        const searchRegex = new RegExp(search, "i");
        filter.$or = [
          { nameEnglish: searchRegex },
          { nameHindi: searchRegex },
          { shortDescriptionEnglish: searchRegex },
          { shortDescriptionHindi: searchRegex }
        ];
      }

      let weekdays = [];

      if (req.query.weekday) {
        weekdays = req.query.weekday.split(",");
      }

      if (weekdays.length > 0) {
        filter.weekdays = { $in: weekdays };
      }

      if (minPrice !== null && maxPrice !== null) {
        filter.price = { $gte: minPrice, $lte: maxPrice };
      }

      if (categories.length > 0) {
        filter.categoryId = { $in: categories };
      }
      
      const skip = (page - 1) * limit;
      
      const chadhawa = await Chadhawa.find(filter)
        .populate('categoryId', 'nameEnglish nameHindi')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Chadhawa.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: 'Chadhawa items retrieved successfully',
        data: chadhawa,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      console.error('Error getting Chadhawa:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get Chadhawa items',
        error: error.message
      });
    }
  },

  // Get Chadhawa by ID
  async getChadhawaById(req, res) {
    try {
      const chadhawa = await Chadhawa.findById(req.params.id)
        .populate('categoryId', 'nameEnglish nameHindi');
      
      if (!chadhawa) {
        return res.status(404).json({
          success: false,
          message: 'Chadhawa item not found'
        });
      }

      res.status(200).json({
        success: true,
        data: chadhawa
      });
    } catch (error) {
      console.error('Error getting Chadhawa:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get Chadhawa item',
        error: error.message
      });
    }
  },

  // Create new Chadhawa item
  async createChadhawa(req, res) {
    try {
      const {
        categoryId,
        nameEnglish,
        nameHindi,
        descriptionEnglish,
        descriptionHindi,
        shortDescriptionEnglish,
        shortDescriptionHindi,
        weekdays,
        images,
        offerings
      } = req.body;

     
      
      // Validation
      if (!categoryId || !nameEnglish || !nameHindi ||!weekdays) {
        return res.status(400).json({
          success: false,
          message: 'categoryId, nameEnglish, and nameHindi are required'
        });
      }

      // Validate categoryId exists
      const categoryExists = await ChadhawaCategory.findById(categoryId);
      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Validate offerings if provided
      if (offerings && Array.isArray(offerings)) {
        for (let offering of offerings) {
          if (!offering.nameEnglish || !offering.nameHindi || offering.price === undefined) {
            return res.status(400).json({
              success: false,
              message: 'Each offering must have nameEnglish, nameHindi, and price'
            });
          }
        }
      }

      const newChadhawa = new Chadhawa({
        categoryId,
        nameEnglish,
        nameHindi,
        descriptionEnglish,
        descriptionHindi,
        shortDescriptionEnglish,
        shortDescriptionHindi,
        weekdays,
        images: images || [],
        offerings: offerings || []
      });

      const savedChadhawa = await newChadhawa.save();
      await savedChadhawa.populate('categoryId', 'nameEnglish nameHindi');

      res.status(201).json({
        success: true,
        message: 'Chadhawa item created successfully',
        data: savedChadhawa
      });
    } catch (error) {
      console.error('Error creating Chadhawa:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create Chadhawa item',
        error: error.message
      });
    }
  },

  // Update Chadhawa item
  async updateChadhawa(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if Chadhawa exists
      const existingChadhawa = await Chadhawa.findById(id);
      if (!existingChadhawa) {
        return res.status(404).json({
          success: false,
          message: 'Chadhawa item not found'
        });
      }

      // If categoryId is being updated, verify it exists
      if (updateData.categoryId && updateData.categoryId !== existingChadhawa.categoryId.toString()) {
        const categoryExists = await ChadhawaCategory.findById(updateData.categoryId);
        if (!categoryExists) {
          return res.status(404).json({
            success: false,
            message: 'Category not found'
          });
        }
      }

      // Validate offerings if provided
      if (updateData.offerings && Array.isArray(updateData.offerings)) {
        for (let offering of updateData.offerings) {
          if (!offering.nameEnglish || !offering.nameHindi || offering.price === undefined) {
            return res.status(400).json({
              success: false,
              message: 'Each offering must have nameEnglish, nameHindi, and price'
            });
          }
        }
      }

      console.log(updateData.weekdays);
      

      const updatedChadhawa = await Chadhawa.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('categoryId', 'nameEnglish nameHindi');

      res.status(200).json({
        success: true,
        message: 'Chadhawa item updated successfully',
        data: updatedChadhawa
      });
    } catch (error) {
      console.error('Error updating Chadhawa:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update Chadhawa item',
        error: error.message
      });
    }
  },

  // Delete Chadhawa item
  async deleteChadhawa(req, res) {
    try {
      const { id } = req.params;

      const chadhawa = await Chadhawa.findById(id);
      if (!chadhawa) {
        return res.status(404).json({
          success: false,
          message: 'Chadhawa item not found'
        });
      }

      await Chadhawa.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Chadhawa item deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting Chadhawa:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete Chadhawa item',
        error: error.message
      });
    }
  },

  // Toggle Chadhawa active/inactive
  async toggleChadhawaActive(req, res) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const chadhawa = await Chadhawa.findById(id);
      if (!chadhawa) {
        return res.status(404).json({
          success: false,
          message: 'Chadhawa item not found'
        });
      }

      chadhawa.isActive = isActive;
      await chadhawa.save();

      res.status(200).json({
        success: true,
        message: 'Chadhawa status updated successfully',
        data: chadhawa
      });
    } catch (error) {
      console.error('Error toggling Chadhawa status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to toggle Chadhawa status',
        error: error.message
      });
    }
  },

  // Get Chadhawa items by category
  async getItemsByCategory(req, res) {
    try {
      const { categoryId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID'
        });
      }

      const items = await Chadhawa.find({ categoryId, isActive: true })
        .populate('categoryId', 'nameEnglish nameHindi')
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        data: items
      });
    } catch (error) {
      console.error('Error getting items by category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get items',
        error: error.message
      });
    }
  }
};

module.exports = { chaddhawaCategoryController, chadhawaController };