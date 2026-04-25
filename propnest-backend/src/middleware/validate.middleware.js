const { z } = require('zod');

const registerBuyerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

const registerBuilderSchema = registerBuyerSchema.extend({
  companyName: z.string().min(2, 'Company name is required')
});

const createPropertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  type: z.enum(['flat', 'villa', 'bungalow', 'penthouse', 'plot', 'agricultural']),
  priceType: z.enum(['buy', 'rent']),
  price: z.number().positive('Price must be greater than 0'),
  area: z.number().positive('Area must be greater than 0'),
  bedrooms: z.number().optional(),
  bathrooms: z.number().optional(),
  floor: z.number().optional(),
  totalFloors: z.number().optional(),
  age: z.number().optional(),
  furnishing: z.enum(['unfurnished', 'semi-furnished', 'fully-furnished']).optional(),
  parking: z.boolean().optional(),
  facing: z.string().optional(),
  amenities: z.array(z.string()).optional(),
  description: z.string().max(1000).optional(),
  photos: z.array(z.object({
    url: z.string(),
    publicId: z.string().optional()
  })).min(1, 'At least 1 photo is required'),
  videoUrl: z.string().optional(),
  panoramaUrl: z.string().optional(),
  panoramaPublicId: z.string().optional(),
  floorPlanUrl: z.string().optional(),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
    address: z.string().optional(),
    locality: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().optional(),
    pincode: z.string().optional()
  })
});

const createValidator = (schema) => {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ success: false, errors: error.errors });
      }
      return res.status(400).json({ success: false, message: error.message });
    }
  };
};

module.exports = {
  createPropertySchema,
  registerBuyerSchema,
  registerBuilderSchema,
  createValidator
};
