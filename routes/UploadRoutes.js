const express = require('express');
const router = express.Router();
const { uploadConfigs, getFileUrl, deleteFile } = require('../middleware/uploadMiddleware');

// Single image upload endpoint
router.post('/image', uploadConfigs.singleImage, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No image file provided'
      });
    }

    const fileUrl = getFileUrl(req, req.file.filename, 'images');
    
    res.status(200).json({
      status: 'success',
      message: 'Image uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in image upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during image upload'
    });
  }
});

// Multiple images upload endpoint
router.post('/images', uploadConfigs.multipleImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No image files provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: getFileUrl(req, file.filename, 'images'),
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in multiple images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during images upload'
    });
  }
});

// Single video upload endpoint
router.post('/video', uploadConfigs.singleVideo, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No video file provided'
      });
    }

    const fileUrl = getFileUrl(req, req.file.filename, 'videos');
    
    res.status(200).json({
      status: 'success',
      message: 'Video uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in video upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during video upload'
    });
  }
});

// Multiple videos upload endpoint
router.post('/videos', uploadConfigs.multipleVideos, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No video files provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: getFileUrl(req, file.filename, 'videos'),
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} videos uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in multiple videos upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during videos upload'
    });
  }
});

// Single audio upload endpoint
router.post('/audio', uploadConfigs.singleAudio, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No audio file provided'
      });
    }

    const fileUrl = getFileUrl(req, req.file.filename, 'audio');
    
    res.status(200).json({
      status: 'success',
      message: 'Audio uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in audio upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during audio upload'
    });
  }
});

// Multiple audio files upload endpoint
router.post('/audio-files', uploadConfigs.multipleAudio, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No audio files provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: getFileUrl(req, file.filename, 'audio'),
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} audio files uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in multiple audio files upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during audio files upload'
    });
  }
});

// Mixed files upload endpoint (images, videos, audio, documents)
router.post('/mixed', uploadConfigs.mixedFiles, (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No files provided'
      });
    }

    const uploadedFiles = {};
    
    // Process each file type
    Object.keys(req.files).forEach(fieldName => {
      const files = req.files[fieldName];
      // Map field name to subfolder
      let subfolder = fieldName;
      if (fieldName === 'audioFiles') {
        subfolder = 'audio';
      }
      
      uploadedFiles[fieldName] = files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        url: getFileUrl(req, file.filename, subfolder),
        path: file.path
      }));
    });
    
    res.status(200).json({
      status: 'success',
      message: 'Files uploaded successfully',
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in mixed files upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during files upload'
    });
  }
});

// Story images upload endpoint
router.post('/story-images', uploadConfigs.storyImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No story images provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: getFileUrl(req, file.filename, 'stories'),
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} story images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in story images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during story images upload'
    });
  }
});

// Banner image upload endpoint
router.post('/banner-image', uploadConfigs.bannerImage, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No banner image provided'
      });
    }

    const fileUrl = getFileUrl(req, req.file.filename, 'banners');
    
    res.status(200).json({
      status: 'success',
      message: 'Banner image uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in banner image upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during banner image upload'
    });
  }
});

// Puja images upload endpoint
router.post('/puja-images', uploadConfigs.pujaImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No puja images provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/pujas/${file.filename}`,
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} puja images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in puja images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during puja images upload'
    });
  }
});

// Mandir images upload endpoint
router.post('/mandir-images', uploadConfigs.mandirImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No mandir images provided'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/mandirs/${file.filename}`,
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} mandir images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in mandir images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during mandir images upload'
    });
  }
});

// Product images upload endpoint
router.post('/product-images', uploadConfigs.productImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No product images provided'
      });
    }

    // Return only relative paths (not full URLs) for database storage flexibility
    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/products/${file.filename}`, // Relative path only
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} product images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in product images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during product images upload'
    });
  }
});

// Prasad images upload endpoint
router.post('/prasad-images', uploadConfigs.prasadImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No prasad images provided'
      });
    }

    // Return only relative paths (not full URLs) for database storage
    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/prasad/${file.filename}`, // Relative path only
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} prasad images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in prasad images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during prasad images upload'
    });
  }
});

// Post images upload endpoint
router.post('/post-images', uploadConfigs.postImages, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No post images provided'
      });
    }

    // Return only relative paths (not full URLs) for database storage
    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/post/${file.filename}`, // Relative path only
      path: file.path
    }));
    
    res.status(200).json({
      status: 'success',
      message: `${req.files.length} post images uploaded successfully`,
      data: uploadedFiles
    });
  } catch (error) {
    console.error('Error in post images upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during post images upload'
    });
  }
});

// Delete file endpoint
router.delete('/file/:filename/:subfolder?', (req, res) => {
  try {
    const { filename, subfolder = 'images' } = req.params;
    const filePath = require('path').join(__dirname, '../uploads', subfolder, filename);
    
    const deleted = deleteFile(filePath);
    
    if (deleted) {
      res.status(200).json({
        status: 'success',
        message: 'File deleted successfully'
      });
    } else {
      res.status(404).json({
        status: 'error',
        message: 'File not found or could not be deleted'
      });
    }
  } catch (error) {
    console.error('Error in file deletion:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during file deletion'
    });
  }
});

// Generic upload endpoint - handles dynamic file uploads from frontend
// Accepts: file (FormData), path (optional, for category identification)
router.post('/', uploadConfigs.singleImage, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file provided'
      });
    }

    // Return file path for database storage
    const filePath = `/uploads/chadhawa/${req.file.filename}`;
    
    res.status(200).json({
      status: 'success',
      message: 'File uploaded successfully',
      filePath: filePath,
      path: filePath,
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: filePath
      }
    });
  } catch (error) {
    console.error('Error in generic upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during file upload'
    });
  }
});

// Acharya image upload endpoint
router.post('/acharya-image', uploadConfigs.singleImage, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No acharya image provided'
      });
    }

    const fileUrl = `/uploads/acharyas/${req.file.filename}`;
    
    res.status(200).json({
      status: 'success',
      message: 'Acharya image uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in acharya image upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during acharya image upload'
    });
  }
});

// Jyotish image upload endpoint
router.post('/jyotish-image', uploadConfigs.jyotishImage, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No jyotish image provided'
      });
    }

    const fileUrl = `/uploads/jyotish/${req.file.filename}`;
    
    res.status(200).json({
      status: 'success',
      message: 'Jyotish image uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Error in jyotish image upload:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error during jyotish image upload'
    });
  }
});

// Get upload limits info
router.get('/limits', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Upload limits information',
    data: {
      maxFileSize: '5MB',
      maxFileSizeBytes: 5 * 1024 * 1024,
      maxFiles: 10,
      allowedImageTypes: ['jpeg', 'jpg', 'png', 'gif', 'webp', 'svg'],
      allowedVideoTypes: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'],
      allowedAudioTypes: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a', 'aiff'],
      allowedDocTypes: ['pdf', 'doc', 'docx', 'txt']
    }
  });
});

module.exports = router;