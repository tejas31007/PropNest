const multer = require('multer');
const { photoStorage, videoStorage, panoramaStorage, documentStorage } = require('../config/cloudinary');

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const videoFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const documentFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const uploadPhotos = multer({ 
  storage: photoStorage, 
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: imageFilter 
}).array('photos', 20);

const uploadVideo = multer({ 
  storage: videoStorage, 
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: videoFilter 
}).single('video');

const uploadPanorama = multer({ 
  storage: panoramaStorage, 
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: imageFilter 
}).single('panorama');

const uploadDocument = multer({ 
  storage: documentStorage, 
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: documentFilter 
}).array('documents', 3);

const handleUploadError = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err.message === 'Invalid file type') {
          return res.status(400).json({ success: false, message: 'Invalid file type' });
        }
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ success: false, message: 'File too large' });
        }
        return res.status(400).json({ success: false, message: err.message });
      }
      next();
    });
  };
};

module.exports = {
  uploadPhotos: handleUploadError(uploadPhotos),
  uploadVideo: handleUploadError(uploadVideo),
  uploadPanorama: handleUploadError(uploadPanorama),
  uploadDocument: handleUploadError(uploadDocument)
};
