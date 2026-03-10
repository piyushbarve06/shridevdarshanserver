const StatusCategory = require("../models/statusCategoryModel");
const StatusImage = require("../models/statusImageModel");
const StatusLanguage = require("../models/statusLanguageModel");
const StatusTitle = require("../models/statusTitleModel");
const StatusTag = require("../models/statusTagModel");

// ========== HELPER FUNCTIONS FOR DATA TRANSFORMATION ==========

// Transform backend title format to frontend expected format
const transformStatusTitle = (title) => {
  if (!title) return null;
  
  let titleNameEn = '';
  let titleNameHi = '';
  
  // Extract English and Hindi titles from the titles array
  if (title.titles && Array.isArray(title.titles)) {
    title.titles.forEach(t => {
      if (t.languageName === 'English' || t.languageName === 'english') {
        titleNameEn = t.title;
      } else if (t.languageName === 'Hindi' || t.languageName === 'hindi') {
        titleNameHi = t.title;
      }
    });
  }
  
  return {
    _id: title._id,
    id: title._id,
    titleNameEn,
    titleNameHi,
    isActive: title.isActive
  };
};

// Transform backend tag format to frontend expected format
const transformStatusTag = (tag) => {
  if (!tag) return null;
  
  let tagNameEn = '';
  let tagNameHi = '';
  
  // Extract English and Hindi tags from the tags array
  if (tag.tags && Array.isArray(tag.tags)) {
    tag.tags.forEach(t => {
      if (t.languageName === 'English' || t.languageName === 'english') {
        tagNameEn = t.tag;
      } else if (t.languageName === 'Hindi' || t.languageName === 'hindi') {
        tagNameHi = t.tag;
      }
    });
  }
  
  return {
    _id: tag._id,
    id: tag._id,
    tagNameEn,
    tagNameHi,
    isActive: tag.isActive
  };
};

// Transform backend language format to frontend expected format
const transformStatusLanguage = (language) => {
  if (!language) return null;
  
  // Map language names to bilingual display names and codes
  const languageMap = {
    'english': { nameEn: 'English', nameHi: 'अंग्रेजी', code: 'en' },
    'hindi': { nameEn: 'Hindi', nameHi: 'हिंदी', code: 'hi' },
    'english (us)': { nameEn: 'English (US)', nameHi: 'अंग्रेजी (यूएस)', code: 'en' },
    'english (uk)': { nameEn: 'English (UK)', nameHi: 'अंग्रेजी (यूके)', code: 'en-GB' },
  };
  
  const langLower = language.languageName.toLowerCase();
  const langData = languageMap[langLower] || {
    nameEn: language.languageName,
    nameHi: language.languageName,
    code: langLower.substring(0, 2)
  };
  
  return {
    _id: language._id,
    id: language._id,
    languageNameEn: langData.nameEn,
    languageNameHi: langData.nameHi,
    code: langData.code,
    isActive: language.isActive
  };
};

// ========== STATUS CATEGORY CONTROLLERS ==========

// Get all status categories
const getAllStatusCategories = async (req, res) => {
  try {
    const categories = await StatusCategory.find().sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Status categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    console.error('Error in getAllStatusCategories:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get status category by ID
const getStatusCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await StatusCategory.findById(id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Status category not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Status category retrieved successfully',
      data: category
    });
  } catch (error) {
    console.error('Error in getStatusCategoryById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new status category
const createStatusCategory = async (req, res) => {
  try {
    const { categoryNameEn, categoryNameHi, categoryStatus } = req.body;

    // Validation
    if (!categoryNameEn || categoryNameEn.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'English category name is required and must be at least 2 characters'
      });
    }

    if (!categoryNameHi || categoryNameHi.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Hindi category name is required and must be at least 2 characters'
      });
    }

    if (!categoryStatus || categoryStatus.trim().length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Category status is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newCategory = new StatusCategory({
      uid: uid.toString(),
      categoryNameEn,
      categoryNameHi,
      categoryStatus,
      isActive: true
    });

    await newCategory.save();

    return res.status(201).json({
      status: 'success',
      message: 'Status category created successfully',
      data: newCategory
    });
  } catch (error) {
    console.error('Error in createStatusCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update status category
const updateStatusCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryNameEn, categoryNameHi, categoryStatus, isActive } = req.body;

    const category = await StatusCategory.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Status category not found'
      });
    }

    // Validation for updates
    if (categoryNameEn !== undefined && categoryNameEn.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'English category name must be at least 2 characters'
      });
    }

    if (categoryNameHi !== undefined && categoryNameHi.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Hindi category name must be at least 2 characters'
      });
    }

    const updatedCategory = await StatusCategory.findByIdAndUpdate(
      id,
      {
        categoryNameEn: categoryNameEn !== undefined ? categoryNameEn : category.categoryNameEn,
        categoryNameHi: categoryNameHi !== undefined ? categoryNameHi : category.categoryNameHi,
        categoryStatus: categoryStatus !== undefined ? categoryStatus : category.categoryStatus,
        isActive: isActive !== undefined ? isActive : category.isActive
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Status category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in updateStatusCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete status category
const deleteStatusCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await StatusCategory.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Status category not found'
      });
    }

    // Check if any images reference this category
    const relatedImages = await StatusImage.findOne({ categoryId: id });
    if (relatedImages) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete category with existing status images. Please delete all related images first.'
      });
    }

    await StatusCategory.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Status category deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStatusCategory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle category active status
const toggleStatusCategoryActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const category = await StatusCategory.findById(id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Status category not found'
      });
    }

    const updatedCategory = await StatusCategory.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !category.isActive },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: `Status category ${updatedCategory.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error in toggleStatusCategoryActive:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ========== STATUS IMAGE CONTROLLERS ==========

// Get all status images
const getAllStatusImages = async (req, res) => {
  try {
    const images = await StatusImage.find().populate('categoryId').sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Status images retrieved successfully',
      data: images
    });
  } catch (error) {
    console.error('Error in getAllStatusImages:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get status image by ID
const getStatusImageById = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await StatusImage.findById(id).populate('categoryId');
    
    if (!image) {
      return res.status(404).json({
        status: 'error',
        message: 'Status image not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Status image retrieved successfully',
      data: image
    });
  } catch (error) {
    console.error('Error in getStatusImageById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new status image
const createStatusImage = async (req, res) => {
  try {
    const { statusNameEn, statusNameHi, categoryId } = req.body;
    const imagePath = req.file ? `/uploads/statusimage/${req.file.filename}` : null;

    // Validation
    if (!statusNameEn || statusNameEn.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'English status name is required and must be at least 2 characters'
      });
    }

    if (!statusNameHi || statusNameHi.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Hindi status name is required and must be at least 2 characters'
      });
    }

    if (!categoryId) {
      return res.status(400).json({
        status: 'error',
        message: 'Category ID is required'
      });
    }

    if (!imagePath) {
      return res.status(400).json({
        status: 'error',
        message: 'Image file is required'
      });
    }

    // Verify category exists
    const category = await StatusCategory.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Selected category not found'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newImage = new StatusImage({
      uid: uid.toString(),
      statusNameEn,
      statusNameHi,
      categoryId,
      imagePath,
      isActive: true
    });

    await newImage.save();
    await newImage.populate('categoryId');

    return res.status(201).json({
      status: 'success',
      message: 'Status image created successfully',
      data: newImage
    });
  } catch (error) {
    console.error('Error in createStatusImage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update status image
const updateStatusImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { statusNameEn, statusNameHi, categoryId, isActive } = req.body;
    const imagePath = req.file ? `/uploads/statusimage/${req.file.filename}` : null;

    const statusImage = await StatusImage.findById(id);
    if (!statusImage) {
      return res.status(404).json({
        status: 'error',
        message: 'Status image not found'
      });
    }

    // Validation for updates
    if (statusNameEn !== undefined && statusNameEn.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'English status name must be at least 2 characters'
      });
    }

    if (statusNameHi !== undefined && statusNameHi.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Hindi status name must be at least 2 characters'
      });
    }

    // Verify category exists if being updated
    if (categoryId && categoryId !== statusImage.categoryId.toString()) {
      const category = await StatusCategory.findById(categoryId);
      if (!category) {
        return res.status(404).json({
          status: 'error',
          message: 'Selected category not found'
        });
      }
    }

    const updatedImage = await StatusImage.findByIdAndUpdate(
      id,
      {
        statusNameEn: statusNameEn !== undefined ? statusNameEn : statusImage.statusNameEn,
        statusNameHi: statusNameHi !== undefined ? statusNameHi : statusImage.statusNameHi,
        categoryId: categoryId !== undefined ? categoryId : statusImage.categoryId,
        imagePath: imagePath !== null ? imagePath : statusImage.imagePath,
        isActive: isActive !== undefined ? isActive : statusImage.isActive
      },
      { new: true }
    ).populate('categoryId');

    return res.status(200).json({
      status: 'success',
      message: 'Status image updated successfully',
      data: updatedImage
    });
  } catch (error) {
    console.error('Error in updateStatusImage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete status image
const deleteStatusImage = async (req, res) => {
  try {
    const { id } = req.params;

    const image = await StatusImage.findById(id);
    if (!image) {
      return res.status(404).json({
        status: 'error',
        message: 'Status image not found'
      });
    }

    await StatusImage.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Status image deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStatusImage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle image active status
const toggleStatusImageActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const image = await StatusImage.findById(id);
    if (!image) {
      return res.status(404).json({
        status: 'error',
        message: 'Status image not found'
      });
    }

    const updatedImage = await StatusImage.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !image.isActive },
      { new: true }
    ).populate('categoryId');

    return res.status(200).json({
      status: 'success',
      message: `Status image ${updatedImage.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedImage
    });
  } catch (error) {
    console.error('Error in toggleStatusImageActive:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ========== STATUS LANGUAGE CONTROLLERS ==========

// Get all status languages
const getAllStatusLanguages = async (req, res) => {
  try {
    const languages = await StatusLanguage.find().sort({ createdAt: -1 });
    
    // Transform language data to Flutter expected format
    const transformedLanguages = languages.map(language => 
      transformStatusLanguage(language)
    );
    
    return res.status(200).json({
      status: 'success',
      message: 'Status languages retrieved successfully',
      data: languages
    });
  } catch (error) {
    console.error('Error in getAllStatusLanguages:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get status language by ID
const getStatusLanguageById = async (req, res) => {
  try {
    const { id } = req.params;
    const language = await StatusLanguage.findById(id);
    
    if (!language) {
      return res.status(404).json({
        status: 'error',
        message: 'Status language not found'
      });
    }

    // Transform language data to Flutter expected format
    const transformedLanguage = transformStatusLanguage(language);

    return res.status(200).json({
      status: 'success',
      message: 'Status language retrieved successfully',
      data: language
    });
  } catch (error) {
    console.error('Error in getStatusLanguageById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new status language
const createStatusLanguage = async (req, res) => {
  try {
    const { languageName } = req.body;

    // Validation
    if (!languageName || languageName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Language name is required and must be at least 2 characters'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newLanguage = new StatusLanguage({
      uid: uid.toString(),
      languageName: languageName.trim(),
      isActive: true
    });

    await newLanguage.save();

    // Transform language data to Flutter expected format
    const transformedLanguage = transformStatusLanguage(newLanguage);

    return res.status(201).json({
      status: 'success',
      message: 'Status language created successfully',
      data: newLanguage
    });
  } catch (error) {
    console.error('Error in createStatusLanguage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update status language
const updateStatusLanguage = async (req, res) => {
  try {
    const { id } = req.params;
    const { languageName, isActive } = req.body;

    const language = await StatusLanguage.findById(id);
    if (!language) {
      return res.status(404).json({
        status: 'error',
        message: 'Status language not found'
      });
    }

    // Validation for updates
    if (languageName !== undefined && languageName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Language name must be at least 2 characters'
      });
    }

    const updatedLanguage = await StatusLanguage.findByIdAndUpdate(
      id,
      {
        languageName: languageName !== undefined ? languageName.trim() : language.languageName,
        isActive: isActive !== undefined ? isActive : language.isActive
      },
      { new: true }
    );

    // Transform language data to Flutter expected format
    const transformedLanguage = transformStatusLanguage(updatedLanguage);

    return res.status(200).json({
      status: 'success',
      message: 'Status language updated successfully',
      data: updatedLanguage
    });
  } catch (error) {
    console.error('Error in updateStatusLanguage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete status language
const deleteStatusLanguage = async (req, res) => {
  try {
    const { id } = req.params;

    const language = await StatusLanguage.findById(id);
    if (!language) {
      return res.status(404).json({
        status: 'error',
        message: 'Status language not found'
      });
    }

    await StatusLanguage.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Status language deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStatusLanguage:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle language active status
const toggleStatusLanguageActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const language = await StatusLanguage.findById(id);
    if (!language) {
      return res.status(404).json({
        status: 'error',
        message: 'Status language not found'
      });
    }

    const updatedLanguage = await StatusLanguage.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !language.isActive },
      { new: true }
    );

    // Transform language data to Flutter expected format
    const transformedLanguage = transformStatusLanguage(updatedLanguage);

    return res.status(200).json({
      status: 'success',
      message: `Status language ${updatedLanguage.isActive ? 'activated' : 'deactivated'} successfully`,
      data: updatedLanguage
    });
  } catch (error) {
    console.error('Error in toggleStatusLanguageActive:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ========== STATUS TITLE CONTROLLERS ==========

// Get all status titles
const getAllStatusTitles = async (req, res) => {
  try {
    const titles = await StatusTitle.find().populate('titles.languageId').sort({ createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: 'Status titles retrieved successfully',
      data: titles
    });
  } catch (error) {
    console.error('Error in getAllStatusTitles:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get status title by ID
const getStatusTitleById = async (req, res) => {
  try {
    const { id } = req.params;
    const title = await StatusTitle.findById(id).populate('titles.languageId');
    
    if (!title) {
      return res.status(404).json({
        status: 'error',
        message: 'Status title not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Status title retrieved successfully',
      data: title
    });
  } catch (error) {
    console.error('Error in getStatusTitleById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new status title
const createStatusTitle = async (req, res) => {
  try {
    const { statusName, titles } = req.body;

    // Validation
    if (!statusName || statusName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Status name is required and must be at least 2 characters'
      });
    }

    if (!titles || !Array.isArray(titles) || titles.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one title in a language is required'
      });
    }

    // Validate each title
    for (let title of titles) {
      if (!title.languageName || title.languageName.trim().length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Language name is required for each title'
        });
      }
      if (!title.title || title.title.trim().length < 2) {
        return res.status(400).json({
          status: 'error',
          message: `Title for ${title.languageName} must be at least 2 characters`
        });
      }
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newTitle = new StatusTitle({
      uid: uid.toString(),
      statusName,
      titles,
      isActive: true
    });

    await newTitle.save();
    await newTitle.populate('titles.languageId');

    // Transform data to match Flutter expected format
    const transformedTitle = transformStatusTitle(newTitle);

    return res.status(201).json({
      status: 'success',
      message: 'Status title created successfully',
      data: transformedTitle
    });
  } catch (error) {
    console.error('Error in createStatusTitle:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update status title
const updateStatusTitle = async (req, res) => {
  try {
    const { id } = req.params;
    const { statusName, titles, isActive } = req.body;

    const statusTitle = await StatusTitle.findById(id);
    if (!statusTitle) {
      return res.status(404).json({
        status: 'error',
        message: 'Status title not found'
      });
    }

    // Validation for updates
    if (statusName !== undefined && statusName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Status name must be at least 2 characters'
      });
    }

    if (titles !== undefined) {
      if (!Array.isArray(titles) || titles.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'At least one title in a language is required'
        });
      }

      // Validate each title
      for (let title of titles) {
        if (!title.languageName || title.languageName.trim().length === 0) {
          return res.status(400).json({
            status: 'error',
            message: 'Language name is required for each title'
          });
        }
        if (!title.title || title.title.trim().length < 2) {
          return res.status(400).json({
            status: 'error',
            message: `Title for ${title.languageName} must be at least 2 characters`
          });
        }
      }
    }

    const updatedTitle = await StatusTitle.findByIdAndUpdate(
      id,
      {
        statusName: statusName !== undefined ? statusName : statusTitle.statusName,
        titles: titles !== undefined ? titles : statusTitle.titles,
        isActive: isActive !== undefined ? isActive : statusTitle.isActive
      },
      { new: true }
    ).populate('titles.languageId');

    // Transform data to match Flutter expected format
    const transformedTitle = transformStatusTitle(updatedTitle);

    return res.status(200).json({
      status: 'success',
      message: 'Status title updated successfully',
      data: transformedTitle
    });
  } catch (error) {
    console.error('Error in updateStatusTitle:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete status title
const deleteStatusTitle = async (req, res) => {
  try {
    const { id } = req.params;

    const statusTitle = await StatusTitle.findById(id);
    if (!statusTitle) {
      return res.status(404).json({
        status: 'error',
        message: 'Status title not found'
      });
    }

    await StatusTitle.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Status title deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStatusTitle:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle title active status
const toggleStatusTitleActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const statusTitle = await StatusTitle.findById(id);
    if (!statusTitle) {
      return res.status(404).json({
        status: 'error',
        message: 'Status title not found'
      });
    }

    const updatedTitle = await StatusTitle.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !statusTitle.isActive },
      { new: true }
    ).populate('titles.languageId');

    // Transform data to match Flutter expected format
    const transformedTitle = transformStatusTitle(updatedTitle);

    return res.status(200).json({
      status: 'success',
      message: `Status title ${updatedTitle.isActive ? 'activated' : 'deactivated'} successfully`,
      data: transformedTitle
    });
  } catch (error) {
    console.error('Error in toggleStatusTitleActive:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// ========== STATUS TAG CONTROLLERS ==========

// Get all status tags
const getAllStatusTags = async (req, res) => {
  try {
    const tags = await StatusTag.find().populate('tags.languageId').sort({ createdAt: -1 });
    
    return res.status(200).json({
      status: 'success',
      message: 'Status tags retrieved successfully',
      data: tags
    });
  } catch (error) {
    console.error('Error in getAllStatusTags:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get status tag by ID
const getStatusTagById = async (req, res) => {
  try {
    const { id } = req.params;
    const tag = await StatusTag.findById(id).populate('tags.languageId');
    
    if (!tag) {
      return res.status(404).json({
        status: 'error',
        message: 'Status tag not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Status tag retrieved successfully',
      data: tag
    });
  } catch (error) {
    console.error('Error in getStatusTagById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new status tag
const createStatusTag = async (req, res) => {
  try {
    const { statusName, tags } = req.body;

    // Validation
    if (!statusName || statusName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Status name is required and must be at least 2 characters'
      });
    }

    if (!tags || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one tag in a language is required'
      });
    }

    // Validate each tag
    for (let tagItem of tags) {
      if (!tagItem.languageName || tagItem.languageName.trim().length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Language name is required for each tag'
        });
      }
      if (!tagItem.tag || tagItem.tag.trim().length < 2) {
        return res.status(400).json({
          status: 'error',
          message: `Tag for ${tagItem.languageName} must be at least 2 characters`
        });
      }
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newTag = new StatusTag({
      uid: uid.toString(),
      statusName,
      tags,
      isActive: true
    });

    await newTag.save();
    await newTag.populate('tags.languageId');

    // Transform data to match Flutter expected format
    const transformedTag = transformStatusTag(newTag);

    return res.status(201).json({
      status: 'success',
      message: 'Status tag created successfully',
      data: transformedTag
    });
  } catch (error) {
    console.error('Error in createStatusTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update status tag
const updateStatusTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { statusName, tags, isActive } = req.body;

    const statusTag = await StatusTag.findById(id);
    if (!statusTag) {
      return res.status(404).json({
        status: 'error',
        message: 'Status tag not found'
      });
    }

    // Validation for updates
    if (statusName !== undefined && statusName.trim().length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Status name must be at least 2 characters'
      });
    }

    if (tags !== undefined) {
      if (!Array.isArray(tags) || tags.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'At least one tag in a language is required'
        });
      }

      // Validate each tag
      for (let tagItem of tags) {
        if (!tagItem.languageName || tagItem.languageName.trim().length === 0) {
          return res.status(400).json({
            status: 'error',
            message: 'Language name is required for each tag'
          });
        }
        if (!tagItem.tag || tagItem.tag.trim().length < 2) {
          return res.status(400).json({
            status: 'error',
            message: `Tag for ${tagItem.languageName} must be at least 2 characters`
          });
        }
      }
    }

    const updatedTag = await StatusTag.findByIdAndUpdate(
      id,
      {
        statusName: statusName !== undefined ? statusName : statusTag.statusName,
        tags: tags !== undefined ? tags : statusTag.tags,
        isActive: isActive !== undefined ? isActive : statusTag.isActive
      },
      { new: true }
    ).populate('tags.languageId');

    // Transform data to match Flutter expected format
    const transformedTag = transformStatusTag(updatedTag);

    return res.status(200).json({
      status: 'success',
      message: 'Status tag updated successfully',
      data: transformedTag
    });
  } catch (error) {
    console.error('Error in updateStatusTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete status tag
const deleteStatusTag = async (req, res) => {
  try {
    const { id } = req.params;

    const statusTag = await StatusTag.findById(id);
    if (!statusTag) {
      return res.status(404).json({
        status: 'error',
        message: 'Status tag not found'
      });
    }

    await StatusTag.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Status tag deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStatusTag:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Toggle tag active status
const toggleStatusTagActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const statusTag = await StatusTag.findById(id);
    if (!statusTag) {
      return res.status(404).json({
        status: 'error',
        message: 'Status tag not found'
      });
    }

    const updatedTag = await StatusTag.findByIdAndUpdate(
      id,
      { isActive: isActive !== undefined ? isActive : !statusTag.isActive },
      { new: true }
    ).populate('tags.languageId');

    // Transform data to match Flutter expected format
    const transformedTag = transformStatusTag(updatedTag);

    return res.status(200).json({
      status: 'success',
      message: `Status tag ${updatedTag.isActive ? 'activated' : 'deactivated'} successfully`,
      data: transformedTag
    });
  } catch (error) {
    console.error('Error in toggleStatusTagActive:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  // Category controllers
  getAllStatusCategories,
  getStatusCategoryById,
  createStatusCategory,
  updateStatusCategory,
  deleteStatusCategory,
  toggleStatusCategoryActive,
  // Image controllers
  getAllStatusImages,
  getStatusImageById,
  createStatusImage,
  updateStatusImage,
  deleteStatusImage,
  toggleStatusImageActive,
  // Language controllers
  getAllStatusLanguages,
  getStatusLanguageById,
  createStatusLanguage,
  updateStatusLanguage,
  deleteStatusLanguage,
  toggleStatusLanguageActive,
  // Title controllers
  getAllStatusTitles,
  getStatusTitleById,
  createStatusTitle,
  updateStatusTitle,
  deleteStatusTitle,
  toggleStatusTitleActive,
  // Tag controllers
  getAllStatusTags,
  getStatusTagById,
  createStatusTag,
  updateStatusTag,
  deleteStatusTag,
  toggleStatusTagActive
};