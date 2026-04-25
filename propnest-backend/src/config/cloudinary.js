const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const photoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'propnest/properties/photos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1200, crop: 'limit', quality: 80 }]
  }
});

const videoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'propnest/properties/videos',
    allowed_formats: ['mp4', 'mov', 'avi'],
    resource_type: 'video'
  }
});

const panoramaStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'propnest/properties/panoramas',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 4096, crop: 'limit' }]
  }
});

const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'propnest/documents',
    allowed_formats: ['jpg', 'jpeg', 'png', 'pdf'],
    resource_type: 'auto'
  }
});

module.exports = {
  cloudinary,
  photoStorage,
  videoStorage,
  panoramaStorage,
  documentStorage
};
