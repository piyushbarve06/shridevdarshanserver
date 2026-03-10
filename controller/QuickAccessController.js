const QuickAccess = require("../models/quickAccessModel");

// Get all quick access items
const getAllQuickAccess = async (req, res) => {
  try {
    const quickAccessItems = await QuickAccess.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Quick access items retrieved successfully',
      data: quickAccessItems
    });
  } catch (error) {
    console.error('Error in getAllQuickAccess:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get quick access item by ID
const getQuickAccessById = async (req, res) => {
  try {
    const { id } = req.params;
    const quickAccessItem = await QuickAccess.findById(id);
    
    if (!quickAccessItem) {
      return res.status(404).json({
        status: 'error',
        message: 'Quick access item not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Quick access item retrieved successfully',
      data: quickAccessItem
    });
  } catch (error) {
    console.error('Error in getQuickAccessById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new quick access item
const createQuickAccess = async (req, res) => {
  try {
    const { title, icon, link, description, order } = req.body;

    if (!title || !link) {
      return res.status(400).json({
        status: 'error',
        message: 'Title and link are required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newQuickAccess = new QuickAccess({
      uid: uid.toString(),
      title,
      icon,
      link,
      description,
      order: order || 0
    });

    await newQuickAccess.save();

    return res.status(201).json({
      status: 'success',
      message: 'Quick access item created successfully',
      data: newQuickAccess
    });
  } catch (error) {
    console.error('Error in createQuickAccess:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update quick access item
const updateQuickAccess = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, icon, link, description, order, isActive } = req.body;

    const quickAccessItem = await QuickAccess.findById(id);
    if (!quickAccessItem) {
      return res.status(404).json({
        status: 'error',
        message: 'Quick access item not found'
      });
    }

    const updatedQuickAccess = await QuickAccess.findByIdAndUpdate(
      id,
      {
        title: title || quickAccessItem.title,
        icon: icon || quickAccessItem.icon,
        link: link || quickAccessItem.link,
        description: description || quickAccessItem.description,
        order: order !== undefined ? order : quickAccessItem.order,
        isActive: isActive !== undefined ? isActive : quickAccessItem.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Quick access item updated successfully',
      data: updatedQuickAccess
    });
  } catch (error) {
    console.error('Error in updateQuickAccess:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete quick access item
const deleteQuickAccess = async (req, res) => {
  try {
    const { id } = req.params;

    const quickAccessItem = await QuickAccess.findById(id);
    if (!quickAccessItem) {
      return res.status(404).json({
        status: 'error',
        message: 'Quick access item not found'
      });
    }

    await QuickAccess.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Quick access item deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteQuickAccess:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllQuickAccess,
  getQuickAccessById,
  createQuickAccess,
  updateQuickAccess,
  deleteQuickAccess
};