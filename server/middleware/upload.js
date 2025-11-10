const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create upload directory if it doesn't exist
const uploadDir = './public/img/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Set storage engine
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'news-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Check file type
function checkFileType(file, cb) {
  // Allowed extensions
  const filetypes = /jpeg|jpg|png|gif|webp/;
  
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  
  // Check mime type
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Images only! Allowed formats: JPEG, JPG, PNG, GIF, WebP'));
  }
}

// Initialize upload
const upload = multer({
  storage: storage,
  limits: { 
    fileSize: 5 * 1024 * 1024 // 5MB max file size
  },
  fileFilter: function(req, file, cb) {
    checkFileType(file, cb);
  }
});

// Error handling middleware
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer error
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).render('error', {
        title: 'Upload Error',
        message: 'File is too large. Maximum size is 5MB.'
      });
    }
    return res.status(400).render('error', {
      title: 'Upload Error',
      message: err.message
    });
  } else if (err) {
    // Other errors
    return res.status(400).render('error', {
      title: 'Upload Error',
      message: err.message
    });
  }
  next();
};

module.exports = upload;
module.exports.handleUploadError = handleUploadError;