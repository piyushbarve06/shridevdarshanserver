const Acharya = require("../models/acharyaModel");
const { getFileUrl } = require("../middleware/uploadMiddleware");

// Get all acharyas
const getAllAcharyas = async (req, res) => {
  try {
    const acharyas = await Acharya.find().sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Acharyas retrieved successfully',
      data: acharyas
    });
  } catch (error) {
    console.error('Error in getAllAcharyas:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get acharya by ID
const getAcharyaById = async (req, res) => {
  try {
    const { id } = req.params;
    const acharya = await Acharya.findById(id);
    
    if (!acharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Acharya not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Acharya retrieved successfully',
      data: acharya
    });
  } catch (error) {
    console.error('Error in getAcharyaById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new acharya
const createAcharya = async (req, res) => {
  try {
    const { 
      acharyaName, 
      acharayanamehindi,
      acharyaAge, 
      acharyaMandir, 
      acharyamandirhindi,
      acharyaLocation, 
      acharyalocationhindi,
      acharyaExperience, 
      acharyaImage,
      isActive 
    } = req.body;

    // Validate required fields
    if (!acharyaName) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya name is required'
      });
    }

    if (!acharyaImage) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya image is required'
      });
    }

    if (acharyaExperience === undefined || acharyaExperience === null) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya experience is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    const imageUrl = getFileUrl(req, acharyaImage, 'acharyas');
    
    const newAcharya = new Acharya({
      uid: uid.toString(),
      acharyaName: acharyaName.trim(),
      acharyaAge: acharyaAge || null,
      acharyaMandir: acharyaMandir ? acharyaMandir.trim() : null,
      acharyaLocation: acharyaLocation ? acharyaLocation.trim() : null,
      acharyaExperience,
      acharyaImage: imageUrl || '',
      isActive: isActive !== undefined ? isActive : true
    });

    await newAcharya.save();

    return res.status(201).json({
      status: 'success',
      message: 'Acharya created successfully',
      data: newAcharya
    });
  } catch (error) {
    console.error('Error in createAcharya:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: errors.join(', ')
      });
    }

    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya with this UID already exists'
      });
    }

    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update acharya
const updateAcharya = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      acharyaName, 
      acharayanamehindi,
      acharyaAge, 
      acharyaMandir, 
      acharyamandirhindi,
      acharyaLocation, 
      acharyalocationhindi,
      acharyaExperience, 
      acharyaImage,
      isActive,
      lastModified 
    } = req.body;

    const acharya = await Acharya.findById(id);
    if (!acharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Acharya not found'
      });
    }

    // Check for conflicts if lastModified is provided
    if (lastModified) {
      const acharyaLastModified = new Date(acharya.updatedAt).getTime();
      const clientLastModified = new Date(lastModified).getTime();
      
      if (acharyaLastModified > clientLastModified) {
        // Conflict detected - return current server data for resolution
        return res.status(409).json({
          status: 'conflict',
          message: 'Acharya has been modified by another user',
          data: {
            current: acharya,
            conflicts: [
              {
                field: 'acharyaName',
                serverValue: acharya.acharyaName,
                label: 'Acharya Name'
              },
              {
                field: 'acharayanamehindi',
                serverValue: acharya.acharayanamehindi,
                label: 'Acharya Name (Hindi)'
              },
              {
                field: 'acharyaAge',
                serverValue: acharya.acharyaAge,
                label: 'Acharya Age'
              },
              {
                field: 'acharyaMandir',
                serverValue: acharya.acharyaMandir,
                label: 'Acharya Mandir'
              },
              {
                field: 'acharyamandirhindi',
                serverValue: acharya.acharyamandirhindi,
                label: 'Acharya Mandir (Hindi)'
              },
              {
                field: 'acharyaLocation',
                serverValue: acharya.acharyaLocation,
                label: 'Acharya Location'
              },
              {
                field: 'acharyalocationhindi',
                serverValue: acharya.acharyalocationhindi,
                label: 'Acharya Location (Hindi)'
              },
              {
                field: 'acharyaExperience',
                serverValue: acharya.acharyaExperience,
                label: 'Acharya Experience'
              },
              {
                field: 'acharyaImage',
                serverValue: acharya.acharyaImage,
                label: 'Acharya Image'
              },
              {
                field: 'isActive',
                serverValue: acharya.isActive,
                label: 'Status'
              }
            ]
          }
        });
      }
    }

    // Validate required fields if they are being updated
    if (acharyaName !== undefined && !acharyaName.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya name cannot be empty'
      });
    }

    if (acharyaImage !== undefined && !acharyaImage) {
      return res.status(400).json({
        status: 'error',
        message: 'Acharya image cannot be empty'
      });
    }

    const updateData = {};
    if (acharyaName !== undefined) updateData.acharyaName = acharyaName.trim();
    if (acharayanamehindi !== undefined) updateData.acharayanamehindi = acharayanamehindi ? acharayanamehindi.trim() : null;
    if (acharyaAge !== undefined) updateData.acharyaAge = acharyaAge;
    if (acharyaMandir !== undefined) updateData.acharyaMandir = acharyaMandir ? acharyaMandir.trim() : null;
    if (acharyamandirhindi !== undefined) updateData.acharyamandirhindi = acharyamandirhindi ? acharyamandirhindi.trim() : null;
    if (acharyaLocation !== undefined) updateData.acharyaLocation = acharyaLocation ? acharyaLocation.trim() : null;
    if (acharyalocationhindi !== undefined) updateData.acharyalocationhindi = acharyalocationhindi ? acharyalocationhindi.trim() : null;
    if (acharyaExperience !== undefined) updateData.acharyaExperience = acharyaExperience;
    if (acharyaImage !== undefined) updateData.acharyaImage = acharyaImage;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedAcharya = await Acharya.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Acharya updated successfully',
      data: updatedAcharya
    });
  } catch (error) {
    console.error('Error in updateAcharya:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: errors.join(', ')
      });
    }

    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete acharya
const deleteAcharya = async (req, res) => {
  try {
    const { id } = req.params;

    const acharya = await Acharya.findById(id);
    if (!acharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Acharya not found'
      });
    }

    await Acharya.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Acharya deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteAcharya:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle acharya status
const toggleAcharyaStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const acharya = await Acharya.findById(id);
    if (!acharya) {
      return res.status(404).json({
        status: 'error',
        message: 'Acharya not found'
      });
    }

    const updatedAcharya = await Acharya.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !acharya.isActive },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: `Acharya ${updatedAcharya.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedAcharya
    });
  } catch (error) {
    console.error('Error in toggleAcharyaStatus:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllAcharyas,
  getAcharyaById,
  createAcharya,
  updateAcharya,
  deleteAcharya,
  toggleAcharyaStatus
};