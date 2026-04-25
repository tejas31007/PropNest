const express = require('express');
const router = express.Router();
const { 
  uploadPropertyPhotos, 
  uploadPropertyVideo, 
  uploadPanorama, 
  uploadDocuments, 
  deleteFile 
} = require('../controllers/upload.controller');
const { 
  uploadPhotos, 
  uploadVideo, 
  uploadPanorama: uploadPanoramaMiddleware, 
  uploadDocument 
} = require('../middleware/upload.middleware');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.post('/photos', protect, restrictTo('builder'), uploadPhotos, uploadPropertyPhotos);
router.post('/video', protect, restrictTo('builder'), uploadVideo, uploadPropertyVideo);
router.post('/panorama', protect, restrictTo('builder'), uploadPanoramaMiddleware, uploadPanorama);
router.post('/documents', protect, restrictTo('builder'), uploadDocument, uploadDocuments);
router.delete('/:publicId', protect, deleteFile);

module.exports = router;
