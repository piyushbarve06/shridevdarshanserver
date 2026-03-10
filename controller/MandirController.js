const Mandir = require("../models/mandirModel");

// Get all mandirs
const getAllMandirs = async (req, res) => {
  try {
    const mandirs = await Mandir.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Mandirs retrieved successfully',
      data: mandirs
    });
  } catch (error) {
    console.error('Error in getAllMandirs:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get mandir by ID
const getMandirById = async (req, res) => {
  try {
    const { id } = req.params;
    const mandir = await Mandir.findById(id);
    
    if (!mandir) {
      return res.status(404).json({
        status: 'error',
        message: 'Mandir not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Mandir retrieved successfully',
      data: mandir
    });
  } catch (error) {
    console.error('Error in getMandirById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new mandir
const createMandir = async (req, res) => {
  try {
    const { title, subtitle, images, description, location } = req.body;

    if (!title) {
      return res.status(400).json({
        status: 'error',
        message: 'Mandir title is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newMandir = new Mandir({
      uid: uid.toString(),
      title,
      subtitle,
      images: images || [],
      description,
      location
    });

    await newMandir.save();

    return res.status(201).json({
      status: 'success',
      message: 'Mandir created successfully',
      data: newMandir
    });
  } catch (error) {
    console.error('Error in createMandir:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update mandir
const updateMandir = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, images, description, location, isActive } = req.body;

    const mandir = await Mandir.findById(id);
    if (!mandir) {
      return res.status(404).json({
        status: 'error',
        message: 'Mandir not found'
      });
    }

    const updatedMandir = await Mandir.findByIdAndUpdate(
      id,
      {
        title: title || mandir.title,
        subtitle: subtitle || mandir.subtitle,
        images: images || mandir.images,
        description: description || mandir.description,
        location: location || mandir.location,
        isActive: isActive !== undefined ? isActive : mandir.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Mandir updated successfully',
      data: updatedMandir
    });
  } catch (error) {
    console.error('Error in updateMandir:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete mandir
const deleteMandir = async (req, res) => {
  try {
    const { id } = req.params;

    const mandir = await Mandir.findById(id);
    if (!mandir) {
      return res.status(404).json({
        status: 'error',
        message: 'Mandir not found'
      });
    }

    await Mandir.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Mandir deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteMandir:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllMandirs,
  getMandirById,
  createMandir,
  updateMandir,
  deleteMandir
};