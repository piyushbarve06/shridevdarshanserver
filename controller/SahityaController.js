const { Sahitya, SahityaCategory } = require('../models/sahityaModel');
const mongoose = require('mongoose');

// Sahitya Category Controllers
const sahityaCategoryController = {
  // Get all categories
  async getAllCategories(req, res) {
    try {
      const categories = await SahityaCategory.find().sort({ createdAt: -1 });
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
      const category = await SahityaCategory.findById(req.params.id);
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
      const { name, nameHindi, description, descriptionHindi } = req.body;

      // Check if category already exists
      const existingCategory = await SahityaCategory.findOne({ 
        $or: [
          { name: { $regex: new RegExp(`^${name}$`, 'i') } },
          { nameHindi: { $regex: new RegExp(`^${nameHindi}$`, 'i') } }
        ]
      });

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }

      const newCategory = new SahityaCategory({
        name,
        nameHindi,
        description,
        descriptionHindi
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
      const existingCategory = await SahityaCategory.findById(id);
      if (!existingCategory) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check for duplicate names (excluding current category)
      if (updateData.name || updateData.nameHindi) {
        const duplicateCategory = await SahityaCategory.findOne({
          _id: { $ne: id },
          $or: [
            ...(updateData.name ? [{ name: { $regex: new RegExp(`^${updateData.name}$`, 'i') } }] : []),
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

      const updatedCategory = await SahityaCategory.findByIdAndUpdate(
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
      const category = await SahityaCategory.findById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      // Check if category has associated Sahitya items
      const sahityaCount = await Sahitya.countDocuments({ category: id });
      if (sahityaCount > 0) {
        return res.status(409).json({
          success: false,
          message: `Cannot delete category. ${sahityaCount} Sahitya items are using this category.`,
          conflictData: { sahityaCount }
        });
      }

      await SahityaCategory.findByIdAndDelete(id);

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
  }
};

// Sahitya Controllers
const sahityaController = {
  // Get all Sahitya items
  async getAllSahitya(req, res) {
    try {
      const { 
        page = 1, 
        limit = 10, 
        category, 
        isActive, 
        isFeatured,
        search 
      } = req.query;

      const filter = {};
      
      if (category) filter.category = category;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';

      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { titleHindi: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { authorHindi: { $regex: search, $options: 'i' } }
        ];
      }

      const skip = (page - 1) * limit;
      
      const sahitya = await Sahitya.find(filter)
      .populate('category', 'name nameHindi')
      .sort({ publishedDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

      const total = await Sahitya.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: 'Sahitya retrieved successfully',
        data: sahitya,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      console.error('Error getting Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get Sahitya',
        error: error.message
      });
    }
  },

  // Get Sahitya by ID
  async getSahityaById(req, res) {
    try {
      const sahitya = await Sahitya.findById(req.params.id).populate('category', 'name nameHindi');
      if (!sahitya) {
        return res.status(404).json({
          success: false,
          message: 'Sahitya not found'
        });
      }

      // Increment view count
      await Sahitya.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

      res.status(200).json({
        success: true,
        data: sahitya
      });
    } catch (error) {
      console.error('Error getting Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get Sahitya',
        error: error.message
      });
    }
  },

  // Create new Sahitya
  async createSahitya(req, res) {
    try {
      const sahityaData = req.body;

      // Parse JSON strings from FormData
      if (typeof sahityaData.content === 'string') {
        try {
          sahityaData.content = JSON.parse(sahityaData.content);
        } catch (e) {
          console.error('Error parsing content JSON:', e);
        }
      }
      
      if (typeof sahityaData.tags === 'string') {
        try {
          sahityaData.tags = JSON.parse(sahityaData.tags);
        } catch (e) {
          console.error('Error parsing tags JSON:', e);
        }
      }

      // Process uploaded files
      if (req.files) {
        if (req.files.images) {
          sahityaData.images = req.files.images.map(file => 
            `uploads/images/${file.filename}`
          );
        }
        
        if (req.files.videos) {
          sahityaData.videos = req.files.videos.map(file => 
            `uploads/videos/${file.filename}`
          );
        }
        
        if (req.files.audioFiles) {
          sahityaData.audioFiles = req.files.audioFiles.map(file => 
            `uploads/audio/${file.filename}`
          );
        }
      }

      // Validate category exists
      const category = await SahityaCategory.findById(sahityaData.category);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      const newSahitya = new Sahitya(sahityaData);
      const savedSahitya = await newSahitya.save();
      
      // Populate category information
      const populatedSahitya = await Sahitya.findById(savedSahitya._id).populate('category', 'name nameHindi');

      res.status(201).json({
        success: true,
        message: 'Sahitya created successfully',
        data: populatedSahitya
      });
    } catch (error) {
      console.error('Error creating Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create Sahitya',
        error: error.message
      });
    }
  },

  // Update Sahitya
  async updateSahitya(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if Sahitya exists
      const existingSahitya = await Sahitya.findById(id);
      if (!existingSahitya) {
        return res.status(404).json({
          success: false,
          message: 'Sahitya not found'
        });
      }

      // Parse JSON strings from FormData
      if (typeof updateData.content === 'string') {
        try {
          updateData.content = JSON.parse(updateData.content);
        } catch (e) {
          console.error('Error parsing content JSON:', e);
        }
      }
      
      if (typeof updateData.tags === 'string') {
        try {
          updateData.tags = JSON.parse(updateData.tags);
        } catch (e) {
          console.error('Error parsing tags JSON:', e);
        }
      }

      // Process uploaded files
      if (req.files) {
        if (req.files.images) {
          updateData.images = req.files.images.map(file => 
            `uploads/images/${file.filename}`
          );
        }
        
        if (req.files.videos) {
          updateData.videos = req.files.videos.map(file => 
            `uploads/videos/${file.filename}`
          );
        }
        
        if (req.files.audioFiles) {
          updateData.audioFiles = req.files.audioFiles.map(file => 
            `uploads/audio/${file.filename}`
          );
        }
      }

      // Validate category if being updated
      if (updateData.category) {
        const category = await SahityaCategory.findById(updateData.category);
        if (!category) {
          return res.status(404).json({
            success: false,
            message: 'Category not found'
          });
        }
      }

      const updatedSahitya = await Sahitya.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('category', 'name nameHindi');

      res.status(200).json({
        success: true,
        message: 'Sahitya updated successfully',
        data: updatedSahitya
      });
    } catch (error) {
      console.error('Error updating Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update Sahitya',
        error: error.message
      });
    }
  },

  // Delete Sahitya
  async deleteSahitya(req, res) {
    try {
      const { id } = req.params;

      const sahitya = await Sahitya.findById(id);
      if (!sahitya) {
        return res.status(404).json({
          success: false,
          message: 'Sahitya not found'
        });
      }

      await Sahitya.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message: 'Sahitya deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete Sahitya',
        error: error.message
      });
    }
  },

  // Get items by category (convenience endpoint)
  async getItemsByCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const { page = 1, limit = 10 } = req.query;

      // Validate category exists
      const category = await SahityaCategory.findById(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }

      const skip = (page - 1) * limit;

      const sahitya = await Sahitya.find({ 
        category: categoryId,
        isActive: true 
      })
        .populate('category', 'name nameHindi')
        .sort({ publishedDate: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Sahitya.countDocuments({ 
        category: categoryId,
        isActive: true 
      });

      res.status(200).json({
        success: true,
        status: 'success',
        message: 'Items retrieved successfully',
        data: sahitya,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      console.error('Error getting items by category:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get items',
        error: error.message
      });
    }
  },

  // Search Sahitya (convenience endpoint)
  async searchSahitya(req, res) {
    try {
      const { q, page = 1, limit = 10 } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const skip = (page - 1) * limit;

      const sahitya = await Sahitya.find({
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { titleHindi: { $regex: q, $options: 'i' } },
          { author: { $regex: q, $options: 'i' } },
          { authorHindi: { $regex: q, $options: 'i' } },
          { tags: { $in: [new RegExp(q, 'i')] } }
        ],
        isActive: true
      })
        .populate('category', 'name nameHindi')
        .sort({ publishedDate: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Sahitya.countDocuments({
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { titleHindi: { $regex: q, $options: 'i' } },
          { author: { $regex: q, $options: 'i' } },
          { authorHindi: { $regex: q, $options: 'i' } },
          { tags: { $in: [new RegExp(q, 'i')] } }
        ],
        isActive: true
      });

      res.status(200).json({
        success: true,
        status: 'success',
        message: 'Search completed successfully',
        data: sahitya,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      console.error('Error searching Sahitya:', error);
      res.status(500).json({
        success: false,
        message: 'Search failed',
        error: error.message
      });
    }
  }
};

module.exports = {
  sahityaCategoryController,
  sahityaController
};