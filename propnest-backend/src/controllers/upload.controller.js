const { cloudinary } = require('../config/cloudinary');
const Builder = require('../models/Builder');

const uploadPropertyPhotos = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No photos uploaded' });
    }
    
    const photos = req.files.map(file => ({
      url: file.path,
      publicId: file.filename
    }));
    
    res.json({ success: true, photos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const uploadPropertyVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No video uploaded' });
    }
    
    res.json({ 
      success: true, 
      url: req.file.path,
      publicId: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const uploadPanorama = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No panorama uploaded' });
    }
    
    res.json({ 
      success: true, 
      url: req.file.path,
      publicId: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const uploadDocuments = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No documents uploaded' });
    }
    
    const documents = req.files.map(file => ({
      url: file.path,
      publicId: file.filename,
      fieldName: file.originalname 
    }));

    const builder = await Builder.findOne({ userId: req.user.userId });
    if (builder) {
      documents.forEach(doc => {
        const name = doc.fieldName.toLowerCase();
        if (name.includes('aadhaar')) {
          builder.documents.aadhaar = { url: doc.url, publicId: doc.publicId, verified: false };
        } else if (name.includes('license')) {
          builder.documents.license = { url: doc.url, publicId: doc.publicId, verified: false };
        } else if (name.includes('company')) {
          builder.documents.companyReg = { url: doc.url, publicId: doc.publicId, verified: false };
        }
      });
      await builder.save();
    }
    
    res.json({ success: true, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const { publicId } = req.params;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'publicId is required' });
    }

    await cloudinary.uploader.destroy(publicId);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadPropertyPhotos,
  uploadPropertyVideo,
  uploadPanorama,
  uploadDocuments,
  deleteFile
};
