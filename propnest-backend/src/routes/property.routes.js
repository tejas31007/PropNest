const express = require('express');
const router = express.Router();
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertiesByBuilder,
  getMyProperties,
  incrementInquiry
} = require('../controllers/property.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const { createValidator, createPropertySchema } = require('../middleware/validate.middleware');

router.get('/', getAllProperties);
router.get('/builder/:id', getPropertiesByBuilder);
router.get('/my/listings', protect, restrictTo('builder'), getMyProperties);
router.get('/:id', getPropertyById);

router.post('/', protect, restrictTo('builder'), createValidator(createPropertySchema), createProperty);
router.put('/:id', protect, restrictTo('builder'), createValidator(createPropertySchema), updateProperty);
router.delete('/:id', protect, restrictTo('builder'), deleteProperty);

router.post('/:id/inquire', protect, restrictTo('buyer'), incrementInquiry);

module.exports = router;
