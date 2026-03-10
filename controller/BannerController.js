const Banner = require("../models/bannerModel");
const { getFileUrl } = require("../middleware/uploadMiddleware");

// Get all banners
const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Banners retrieved successfully',
      data: banners
    });
  } catch (error) {
    console.error('Error in getAllBanners:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get banners by position
const getBannersByPosition = async (req, res) => {
  try {
    const { position } = req.params;
    const banners = await Banner.find({ 
      isActive: true, 
      position: position 
    }).sort({ order: 1, createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: `${position} banners retrieved successfully`,
      data: banners
    });
  } catch (error) {
    console.error('Error in getBannersByPosition:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get banner by ID
const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await Banner.findById(id);
    
    if (!banner) {
      return res.status(404).json({
        status: 'error',
        message: 'Banner not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Banner retrieved successfully',
      data: banner
    });
  } catch (error) {
    console.error('Error in getBannerById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new banner
const createBanner = async (req, res) => {
  try {
    const { title, titlehindi, subtitle, subtitlehindi, image, link, position, order } = req.body;

    if (!title || !image) {
      return res.status(400).json({
        status: 'error',
        message: 'Title and image are required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newBanner = new Banner({
      uid: uid.toString(),
      title,
      titlehindi,
      subtitle,
      subtitlehindi,
      image,
      link,
      position: position || 'top',
      order: order || 0
    });

    await newBanner.save();

    return res.status(201).json({
      status: 'success',
      message: 'Banner created successfully',
      data: newBanner
    });
  } catch (error) {
    console.error('Error in createBanner:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update banner
const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, titlehindi, subtitle, subtitlehindi, image, link, position, order, isActive } = req.body;

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({
        status: 'error',
        message: 'Banner not found'
      });
    }

    const updatedBanner = await Banner.findByIdAndUpdate(
      id,
      {
        title: title || banner.title,
        titlehindi: titlehindi !== undefined ? titlehindi : banner.titlehindi,
        subtitle: subtitle !== undefined ? subtitle : banner.subtitle,
        subtitlehindi: subtitlehindi !== undefined ? subtitlehindi : banner.subtitlehindi,
        image: image || banner.image,
        link: link || banner.link,
        position: position || banner.position,
        order: order !== undefined ? order : banner.order,
        isActive: isActive !== undefined ? isActive : banner.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Banner updated successfully',
      data: updatedBanner
    });
  } catch (error) {
    console.error('Error in updateBanner:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete banner
const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({
        status: 'error',
        message: 'Banner not found'
      });
    }

    await Banner.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Banner deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteBanner:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new banner with file upload
const createBannerWithUpload = async (req, res) => {
  try {
    const { title, titlehindi, subtitle, subtitlehindi, link, position, order } = req.body;

    if (!title) {
      return res.status(400).json({
        status: 'error',
        message: 'Title is required'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'Banner image file is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    const imageUrl = getFileUrl(req, req.file.filename, 'banners');
    
    const newBanner = new Banner({
      uid: uid.toString(),
      title,
      titlehindi,
      subtitle,
      subtitlehindi,
      image: imageUrl,
      link,
      position: position || 'top',
      order: order || 0
    });

    await newBanner.save();

    return res.status(201).json({
      status: 'success',
      message: 'Banner created successfully with uploaded image',
      data: newBanner
    });
  } catch (error) {
    console.error('Error in createBannerWithUpload:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update banner with file upload
const updateBannerWithUpload = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, titlehindi, subtitle, subtitlehindi, link, position, order, isActive } = req.body;

    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({
        status: 'error',
        message: 'Banner not found'
      });
    }

    let imageUrl = banner.image;
    if (req.file) {
      imageUrl = getFileUrl(req, req.file.filename, 'banners');
    }

    const updatedBanner = await Banner.findByIdAndUpdate(
      id,
      {
        title: title || banner.title,
        titlehindi: titlehindi !== undefined ? titlehindi : banner.titlehindi,
        subtitle: subtitle !== undefined ? subtitle : banner.subtitle,
        subtitlehindi: subtitlehindi !== undefined ? subtitlehindi : banner.subtitlehindi,
        image: imageUrl,
        link: link || banner.link,
        position: position || banner.position,
        order: order !== undefined ? order : banner.order,
        isActive: isActive !== undefined ? isActive : banner.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Banner updated successfully with uploaded image',
      data: updatedBanner
    });
  } catch (error) {
    console.error('Error in updateBannerWithUpload:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllBanners,
  getBannersByPosition,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
  createBannerWithUpload,
  updateBannerWithUpload
};