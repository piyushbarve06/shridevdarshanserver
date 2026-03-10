const Puja = require("../models/pujaModel");
const PujaCategory = require("../models/pujaCategory");
const PujaTag = require("../models/pujaTag");

// PUJA CRUD OPERATIONS

// Get all pujas
const getAllPujas = async (req, res) => {
  try {
    const { page, limit, isActive, search } = req.query;
    const query = {};

    // Filter by active status
    if (isActive === undefined) {
      query.isActive = true; // Default to active only for backward compatibility
    } else if (isActive !== 'all') {
      query.isActive = isActive === 'true';
    }
    // If isActive is 'all', we don't filter by isActive (show both active and inactive)

    const categories = req.query.categories
      ? req.query.categories.split(",")
      : [];

    const minPrice = req.query.minPrice ? parseInt(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice) : null;

    // Search functionality
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { title: searchRegex },
        { titlehindi: searchRegex },
        { subtitle: searchRegex },
        { subtitlehindi: searchRegex },
        { description: searchRegex },
        { descriptionhindi: searchRegex }
      ];
    }

    let regions = [];

    if (req.query.region) {
      regions = req.query.region.split(",");
    }

    if (regions.length > 0) {
      const regionRegex = new RegExp(regions.join("|"), "i");

      query.$or = [
        { description: regionRegex },
        { descriptionhindi: regionRegex }
      ];
    }

    if (categories.length > 0) {
      query.category = { $in: categories };
    }

    // 💰 PRICE FILTER
    if (minPrice !== null && maxPrice !== null) {
      query.price = { $gte: minPrice, $lte: maxPrice };
    }
    
    let pujasQuery = Puja.find(query).sort({ createdAt: -1 });

    // Check if pagination is requested
    if (page || limit) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      const skip = (pageNum - 1) * limitNum;
      
      const pujas = await pujasQuery.skip(skip).limit(limitNum);
      const total = await Puja.countDocuments(query);
      
      return res.status(200).json({
        status: 'success',
        message: 'Pujas retrieved successfully',
        data: pujas,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalItems: total,
          itemsPerPage: limitNum
        }
      });
    } else {
      // Return all if no pagination params (backward compatibility)
      const pujas = await pujasQuery;
      return res.status(200).json({
        status: 'success',
        message: 'Pujas retrieved successfully',
        data: pujas
      });
    }
  } catch (error) {
    console.error('Error in getAllPujas:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get puja by ID
const getPujaById = async (req, res) => {
  try {
    const { id } = req.params;
    const puja = await Puja.findById(id);
    
    if (!puja) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Puja retrieved successfully',
      data: puja
    });
  } catch (error) {
    console.error('Error in getPujaById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new puja
const createPuja = async (req, res) => {
  try {
    const { 
      title, subtitle, description, category, duration,
      titlehindi, subtitlehindi, descriptionhindi, durationhindi,
      price, discount, rating,
      tags, images,  
    } = req.body;
    
    // Validate required fields
    if (!title || title.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Puja title is required'
      });
    }

    if (!category || category.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Category is required'
      });
    }

    if (price === undefined || price === null || price === '' || isNaN(Number(price))) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid price is required'
      });
    }

    if (Number(price) < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Price cannot be negative'
      });
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one image is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newPuja = new Puja({
      uid: uid.toString(),
      // English fields
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      description: description ? description.trim() : '',
      category: category,
      duration: duration ? duration.trim() : '',
      // Hindi fields
      titlehindi: titlehindi ? titlehindi.trim() : '',
      subtitlehindi: subtitlehindi ? subtitlehindi.trim() : '',
      descriptionhindi: descriptionhindi ? descriptionhindi.trim() : '',
      durationhindi: durationhindi ? durationhindi.trim() : '',
      // Pricing and Metrics
      price: Number(price) || 0,
      discount: Number(discount) || 0,
      rating: Number(rating) || 0.0,
      // Media and scheduling
      tags: tags || [],
      images: images || [],
    });

    await newPuja.save();

    return res.status(201).json({
      status: 'success',
      message: 'Puja created successfully',
      data: newPuja
    });
  } catch (error) {
    console.error('Error in createPuja:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: validationErrors.join(', ')
      });
    }
    
    return res.status(500).json({ 
      status: 'error',
      message: error.message || 'Internal server error' 
    });
  }
};

// Update puja
const updatePuja = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      title, subtitle, description, category, duration,
      titlehindi, subtitlehindi, descriptionhindi, durationhindi,
      price, discount, rating,
      tags, images, isActive 
    } = req.body;
    
    const puja = await Puja.findById(id);
    if (!puja) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja not found'
      });
    }

    // Validate required fields if they are being updated
    if (title !== undefined && (!title || title.trim() === '')) {
      return res.status(400).json({
        status: 'error',
        message: 'Puja title is required'
      });
    }

    if (category !== undefined && (!category || category.trim() === '')) {
      return res.status(400).json({
        status: 'error',
        message: 'Category is required'
      });
    }

    if (price !== undefined && (price === null || price === '' || isNaN(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({
        status: 'error',
        message: 'Price must be a valid positive number'
      });
    }

    if (discount !== undefined && (discount === null || discount === '' || isNaN(Number(discount)) || Number(discount) < 0 || Number(discount) > 100)) {
      return res.status(400).json({
        status: 'error',
        message: 'Discount must be a valid number between 0 and 100'
      });
    }

    if (images !== undefined && (!images || !Array.isArray(images) || images.length === 0)) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one image is required'
      });
    }

    const updatedPuja = await Puja.findByIdAndUpdate(
      id,
      {
        // English fields
        title: title ? title.trim() : puja.title,
        subtitle: subtitle !== undefined ? (subtitle ? subtitle.trim() : '') : puja.subtitle,
        description: description !== undefined ? (description ? description.trim() : '') : puja.description,
        category: category ? category : puja.category,
        duration: duration !== undefined ? (duration ? duration.trim() : '') : puja.duration,
        
        // Hindi fields
        titlehindi: titlehindi !== undefined ? (titlehindi ? titlehindi.trim() : '') : puja.titlehindi,
        subtitlehindi: subtitlehindi !== undefined ? (subtitlehindi ? subtitlehindi.trim() : '') : puja.subtitlehindi,
        descriptionhindi: descriptionhindi !== undefined ? (descriptionhindi ? descriptionhindi.trim() : '') : puja.descriptionhindi,
        durationhindi: durationhindi !== undefined ? (durationhindi ? durationhindi.trim() : '') : puja.durationhindi,
        
        // Pricing and metrics
        price: price !== undefined ? Number(price) : puja.price,
        discount: discount !== undefined ? Number(discount) : puja.discount,
        rating: rating !== undefined ? Number(rating) : puja.rating,
        
        // Media and scheduling
        tags: tags !== undefined ? tags : puja.tags,
        images: images !== undefined ? images : puja.images,
        isActive: isActive !== undefined ? isActive : puja.isActive
      },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Puja updated successfully',
      data: updatedPuja
    });
  } catch (error) {
    console.error('Error in updatePuja:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: validationErrors.join(', ')
      });
    }
    
    return res.status(500).json({ 
      status: 'error',
      message: error.message || 'Internal server error' 
    });
  }
};

// Delete puja
const deletePuja = async (req, res) => {
  try {
    const { id } = req.params;

    const puja = await Puja.findById(id);
    if (!puja) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja not found'
      });
    }

    await Puja.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Puja deleted successfully'
    });
  } catch (error) {
    console.error('Error in deletePuja:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// PUJA CATEGORY OPERATIONS

// Get all puja categories
const getAllPujaCategories = async (req, res) => {
  try {
    const categories = await PujaCategory.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Puja categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllPujaCategories:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get puja category by ID
const getPujaCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await PujaCategory.findById(id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Puja category retrieved successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in getPujaCategoryById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create puja category
const createPujaCategory = async (req, res) => {
  try {
    const { name, nameHindi, description, image } = req.body;

    if (!name || !nameHindi) {
      return res.status(400).json({
        status: 'error',
        message: 'Category name is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newCategory = new PujaCategory({
      uid: uid.toString(),
      name,
      nameHindi,
      description,
      image
    });

    await newCategory.save();

    return res.status(201).json({
      status: 'success',
      message: 'Puja category created successfully',
      data: newCategory
    });
  } catch (error) {
    console.error('Error in createPujaCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update puja category
const updatePujaCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameHindi, description, image, isActive } = req.body;

    const category = await PujaCategory.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja category not found'
      });
    }

    const updatedCategory = await PujaCategory.findByIdAndUpdate(
      id,
      {
        name: name || category.name,
        nameHindi: nameHindi || category.nameHindi,
        description: description || category.description,
        image: image || category.image,
        isActive: isActive !== undefined ? isActive : category.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Puja category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in updatePujaCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete puja category
const deletePujaCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await PujaCategory.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja category not found'
      });
    }

    await PujaCategory.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Puja category deleted successfully'
    });
  } catch (error) {
    console.error('Error in deletePujaCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// PUJA TAG OPERATIONS

// Get all puja tags
const getAllPujaTags = async (req, res) => {
  try {
    const tags = await PujaTag.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Puja tags retrieved successfully',
      data: tags
    });
  } catch (error) {
    console.error('Error in getAllPujaTags:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get puja tag by ID
const getPujaTagById = async (req, res) => {
  try {
    const { id } = req.params;
    const tag = await PujaTag.findById(id);
    
    if (!tag) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja tag not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Puja tag retrieved successfully',
      data: tag
    });
  } catch (error) {
    console.error('Error in getPujaTagById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create puja tag
const createPujaTag = async (req, res) => {
  try {
    const { name, color } = req.body;

    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Tag name is required'
      });
    }

    // Check if tag with same name already exists
    const existingTag = await PujaTag.findOne({ name: name.trim() });
    if (existingTag) {
      return res.status(400).json({
        status: 'error',
        message: 'Tag with this name already exists'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newTag = new PujaTag({
      uid: uid.toString(),
      name: name.trim(),
      color: color || '#007bff'
    });

    await newTag.save();

    return res.status(201).json({
      status: 'success',
      message: 'Puja tag created successfully',
      data: newTag
    });
  } catch (error) {
    console.error('Error in createPujaTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update puja tag
const updatePujaTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color, isActive } = req.body;

    const tag = await PujaTag.findById(id);
    if (!tag) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja tag not found'
      });
    }

    // Check if another tag with same name already exists (excluding current tag)
    if (name && name.trim() !== tag.name) {
      const existingTag = await PujaTag.findOne({ 
        name: name.trim(), 
        _id: { $ne: id } 
      });
      if (existingTag) {
        return res.status(400).json({
          status: 'error',
          message: 'Tag with this name already exists'
        });
      }
    }

    const updatedTag = await PujaTag.findByIdAndUpdate(
      id,
      {
        name: name ? name.trim() : tag.name,
        color: color || tag.color,
        isActive: isActive !== undefined ? isActive : tag.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Puja tag updated successfully',
      data: updatedTag
    });
  } catch (error) {
    console.error('Error in updatePujaTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete puja tag
const deletePujaTag = async (req, res) => {
  try {
    const { id } = req.params;

    const tag = await PujaTag.findById(id);
    if (!tag) {
      return res.status(404).json({
        status: 'error',
        message: 'Puja tag not found'
      });
    }

    await PujaTag.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Puja tag deleted successfully'
    });
  } catch (error) {
    console.error('Error in deletePujaTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  // Puja operations
  getAllPujas,
  getPujaById,
  createPuja,
  updatePuja,
  deletePuja,
  // Category operations
  getAllPujaCategories,
  getPujaCategoryById,
  createPujaCategory,
  updatePujaCategory,
  deletePujaCategory,
  // Tag operations
  getAllPujaTags,
  getPujaTagById,
  createPujaTag,
  updatePujaTag,
  deletePujaTag
};