const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create subdirectories for different file types
const createSubDirectories = () => {
  const subDirs = ['chats', 'images', 'videos', 'audio', 'documents', 'banners', 'stories', 'pujas', 'mandirs', 'products', 'statusimage', 'acharyas', 'profiles', 'samuhik-pooja', 'chadhawa', 'prasad', 'post', 'jyotish'];
  subDirs.forEach(dir => {
    const dirPath = path.join(uploadsDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

createSubDirectories();

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'images'; // default
    
    // Determine upload path based on route or file type
    // Check both baseUrl (full path) and route.path (relative path)
    const fullPath = (req.baseUrl + (req.route ? req.route.path : '')).toLowerCase();
    const routePath = (req.route && req.route.path) ? req.route.path.toLowerCase() : '';
    
    // Debug logging
    console.log('Upload Debug - fullPath:', fullPath, 'routePath:', routePath);
    
    // Check for generic upload endpoint (used by Chadhawa and other modules)
    if (fullPath === '/api/upload' || routePath === '/') {
      // Generic endpoint - check path parameter from query or default to chadhawa
      uploadPath = req.query.path ? req.query.path.split('/').pop() : 'chadhawa';
    } else if (fullPath.includes('product') || routePath.includes('product')) {
      uploadPath = 'products';
    } else if (fullPath.includes('prasad') || routePath.includes('prasad')) {
      uploadPath = 'prasad';
    } else if (fullPath.includes('post') || routePath.includes('post')) {
      uploadPath = 'post';
    } else if (fullPath.includes('jyotish') || routePath.includes('jyotish')) {
      uploadPath = 'jyotish';
    } else if (fullPath.includes('banner') || routePath.includes('banner')) {
      uploadPath = 'banners';
    } else if (fullPath.includes('chadhawa') || routePath.includes('chadhawa')) {
      uploadPath = 'chadhawa';
    } else if (fullPath.includes('story') || fullPath.includes('stories') || routePath.includes('story') || routePath.includes('stories')) {
      uploadPath = 'stories';
    } else if (fullPath.includes('puja') || routePath.includes('puja')) {
      uploadPath = 'pujas';
    } else if (fullPath.includes('mandir') || routePath.includes('mandir')) {
      uploadPath = 'mandirs';
    } else if (fullPath.includes('status') || routePath.includes('status')) {
      uploadPath = 'statusimage';
    } else if (fullPath.includes('chats') || routePath.includes('chats')) {
      uploadPath = 'chatimages';
    } else if (file.mimetype.startsWith('video/')) {
      uploadPath = 'videos';
    } else if (file.mimetype.startsWith('audio/')) {
      uploadPath = 'audio';
    } else if (file.mimetype.startsWith('application/')) {
      uploadPath = 'documents';
    }
    
    console.log('Upload Path Determined:', uploadPath);
    cb(null, path.join(uploadsDir, uploadPath));
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    const fileName = file.fieldname + '-' + uniqueSuffix + fileExtension;
    cb(null, fileName);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedImageTypes = /jpeg|jpg|png|gif|webp|svg|bmp|tiff|heic|heif|jfif/;
  const allowedVideoTypes = /mp4|avi|mov|wmv|flv|webm|mkv|3gp|mpeg|mpg|m4v/;
  const allowedAudioTypes = /mp3|wav|flac|aac|ogg|wma|m4a|aiff/;
  const allowedDocTypes = /pdf|doc|docx|txt|xls|xlsx|ppt|pptx|csv|rtf/;
  
  const fileExtension = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype;
  
  // Check if file type is allowed
  if (mimeType.startsWith('image/') && allowedImageTypes.test(fileExtension)) {
    cb(null, true);
  } else if (mimeType.startsWith('video/') && allowedVideoTypes.test(fileExtension)) {
    cb(null, true);
  } else if (mimeType.startsWith('audio/') && allowedAudioTypes.test(fileExtension)) {
    cb(null, true);
  } else if ((mimeType.startsWith('application/') || mimeType.startsWith('text/') || mimeType === 'application/octet-stream') && allowedDocTypes.test(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.originalname} (${mimeType}). Allowed types: images, videos, audio, documents.`), false);
  }
};

// File size limits (5MB = 5 * 1024 * 1024 bytes)
const FILE_SIZE_LIMIT = 5 * 1024 * 1024; // 5MB

// Create multer upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: FILE_SIZE_LIMIT, // 5MB limit for all files
    files: 10, // Maximum 10 files per request
    fields: 20, // Maximum 20 non-file fields
    fieldNameSize: 100, // Maximum field name size
    fieldSize: 1024 * 1024 // Maximum field value size (1MB)
  }
});

// Error handling middleware for multer
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        return res.status(400).json({
          status: 'error',
          message: 'File size too large. Maximum allowed size is 5MB.',
          error: 'FILE_SIZE_LIMIT_EXCEEDED'
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          status: 'error',
          message: 'Too many files. Maximum 10 files allowed per request.',
          error: 'FILE_COUNT_LIMIT_EXCEEDED'
        });
      case 'LIMIT_UNEXPECTED_FILE':
        return res.status(400).json({
          status: 'error',
          message: 'Unexpected file field.',
          error: 'UNEXPECTED_FILE_FIELD'
        });
      case 'LIMIT_FIELD_COUNT':
        return res.status(400).json({
          status: 'error',
          message: 'Too many fields in the request.',
          error: 'FIELD_COUNT_LIMIT_EXCEEDED'
        });
      default:
        return res.status(400).json({
          status: 'error',
          message: 'File upload error: ' + error.message,
          error: 'UPLOAD_ERROR'
        });
    }
  } else if (error) {
    return res.status(400).json({
      status: 'error',
      message: error.message,
      error: 'INVALID_FILE_TYPE'
    });
  }
  next();
};

// Utility function to get file URL
const getFileUrl = (req, filename, subfolder = 'images') => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `/uploads/${subfolder}/${filename}`;
};

// Utility function to delete file
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// Different upload configurations for different use cases
const uploadConfigs = {
  // Single image upload
  singleImage: upload.single('image'),
  
  // Multiple images upload (max 5)
  multipleImages: upload.array('images', 5),
  
  // Single video upload
  singleVideo: upload.single('video'),
  
  // Multiple videos upload (max 3)
  multipleVideos: upload.array('videos', 3),
  
  // Single audio upload
  singleAudio: upload.single('audio'),
  
  // Multiple audio upload (max 5)
  multipleAudio: upload.array('audioFiles', 5),
  
  // Mixed files upload
  mixedFiles: upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'videos', maxCount: 5 },
    { name: 'audioFiles', maxCount: 5 },
    { name: 'documents', maxCount: 5 }
  ]),
  
  // Story images upload (multiple)
  storyImages: upload.array('storyimages', 10),
  
  // Banner image upload (single)
  bannerImage: upload.single('bannerimage'),
  
  // Puja images upload (multiple)
  pujaImages: upload.array('pujaImages', 8),

  // Mandir images upload (multiple)
  mandirImages: upload.array('mandirImages', 10),
  
  // Product images upload (multiple)
  productImages: upload.array('productImages', 10),
  
  // Prasad images upload (multiple)
  prasadImages: upload.array('prasadImages', 10),
  
  // Post images upload (multiple)
  postImages: upload.array('postImages', 10),

  // Jyotish image upload (single)
  jyotishImage: upload.single('jyotishImage'),
  
  // Status image upload (single)
  statusImage: upload.single('statusimage'),

  chatImages: upload.array('chatimages', 10),
  
  // Any file upload
  anyFile: upload.any()
};

module.exports = {
  upload,
  uploadConfigs,
  handleMulterError,
  getFileUrl,
  deleteFile,
  FILE_SIZE_LIMIT
};