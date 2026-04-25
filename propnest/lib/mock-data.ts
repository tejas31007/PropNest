import { Property, Builder, Buyer, Deal, Notification } from './types';

export const mockBuilders: Builder[] = [
  {
    id: 'bldr_1',
    name: 'Rajesh Mehta',
    companyName: 'Mehta Developers',
    phone: '9876543210',
    email: 'contact@mehtadevelopers.in',
    licenseNumber: 'RERA-MH-00123',
    aadhaarVerified: true,
    licenseVerified: true,
    gstVerified: true,
    profilePhoto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
    companyLogo: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&q=80',
    about: 'Leading real estate developers in Mumbai with over 15 years of experience building premium residential spaces.',
    tagline: 'Building Dreams, Delivering Reality',
    city: 'Mumbai',
    state: 'Maharashtra',
    yearsInBusiness: 15,
    totalListings: 45,
    activeListings: 12,
    rating: 4.8,
    isVerified: true,
    verificationStatus: 'approved'
  },
  {
    id: 'bldr_2',
    name: 'Sanjay Patil',
    companyName: 'Patil Constructions',
    phone: '9822012345',
    email: 'info@patilconstructions.com',
    licenseNumber: 'RERA-MH-00456',
    aadhaarVerified: true,
    licenseVerified: true,
    gstVerified: true,
    profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
    companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&q=80',
    about: 'Specialists in affordable luxury homes and villas in Pune and Nashik.',
    tagline: 'Your Home, Our Passion',
    city: 'Pune',
    state: 'Maharashtra',
    yearsInBusiness: 8,
    totalListings: 20,
    activeListings: 5,
    rating: 4.5,
    isVerified: true,
    verificationStatus: 'approved'
  },
  {
    id: 'bldr_3',
    name: 'Anil Sharma',
    companyName: 'Sharma Properties Ltd',
    phone: '9111223344',
    email: 'sales@sharmaprops.in',
    licenseNumber: 'RERA-DL-00789',
    aadhaarVerified: true,
    licenseVerified: true,
    gstVerified: false,
    profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80',
    companyLogo: 'https://images.unsplash.com/photo-1556761175-5973fc0f32b7?w=200&q=80',
    about: 'Premium builders in Delhi NCR focusing on eco-friendly and smart homes.',
    tagline: 'Innovating Living Spaces',
    city: 'Delhi',
    state: 'Delhi',
    yearsInBusiness: 20,
    totalListings: 100,
    activeListings: 18,
    rating: 4.9,
    isVerified: true,
    verificationStatus: 'approved'
  },
  {
    id: 'bldr_4',
    name: 'Vikram Deshmukh',
    companyName: 'Deshmukh Infra',
    phone: '9555667788',
    email: 'vikram@deshmukhinfra.com',
    licenseNumber: 'RERA-MH-00999',
    aadhaarVerified: true,
    licenseVerified: false,
    gstVerified: true,
    profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    companyLogo: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=200&q=80',
    about: 'Developing high-yield agricultural lands and NA plots across Vidarbha.',
    tagline: 'Invest in Earth. Invest in Future.',
    city: 'Nagpur',
    state: 'Maharashtra',
    yearsInBusiness: 5,
    totalListings: 15,
    activeListings: 8,
    rating: 4.2,
    isVerified: false,
    verificationStatus: 'pending'
  }
];

export const mockBuyers: Buyer[] = [
  {
    id: 'byr_1',
    name: 'Priya Kiran',
    email: 'priya.kiran@example.com',
    phone: '9900112233',
    profilePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
    preferences: { lookingTo: 'buy', cities: ['Mumbai'], propertyTypes: ['Flat'], budgetMin: 10000000, budgetMax: 25000000 },
    savedProperties: ['prop_1', 'prop_3'],
    memberSince: '2023-08-15T10:00:00Z'
  },
  {
    id: 'byr_2',
    name: 'Ramesh Singh',
    email: 'ramesh.singh@example.com',
    phone: '9888776655',
    profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
    preferences: { lookingTo: 'buy', cities: ['Pune'], propertyTypes: ['Villa'], budgetMin: 20000000, budgetMax: 50000000 },
    savedProperties: ['prop_5'],
    memberSince: '2024-01-20T14:30:00Z'
  },
  {
    id: 'byr_3',
    name: 'Neha Gupta',
    email: 'neha.gupta@example.com',
    phone: '9777112233',
    profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80',
    preferences: { lookingTo: 'buy', cities: ['Delhi'], propertyTypes: ['Flat'], budgetMin: 5000000, budgetMax: 15000000 },
    savedProperties: [],
    memberSince: '2024-03-01T09:15:00Z'
  }
];

export const mockProperties: Property[] = [
  {
    id: 'prop_1',
    title: 'Seaview 3BHK Luxury Flat',
    type: 'Flat',
    price: 35000000,
    priceType: 'buy',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    area: '1850',
    bedrooms: 3,
    bathrooms: 3,
    amenities: ['Sea View', 'Gym', 'Swimming Pool', '24/7 Security', 'Club House'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80'
    ],
    locationScore: 9.2,
    scoreBreakdown: { connectivity: 9.5, lifestyle: 9.0, safety: 9.5, environment: 8.8 },
    status: 'approved',
    builderId: 'bldr_1',
    createdAt: '2024-02-10T08:00:00Z'
  },
  {
    id: 'prop_2',
    title: 'Cozy 1BHK in Andheri Vile Parle',
    type: 'Flat',
    price: 45000,
    priceType: 'rent',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400058',
    area: '650',
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['Furnished', 'AC', 'Elevator', 'Metro Nearby'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80'
    ],
    locationScore: 8.5,
    scoreBreakdown: { connectivity: 9.8, lifestyle: 8.5, safety: 8.0, environment: 7.7 },
    status: 'approved',
    builderId: 'bldr_1',
    createdAt: '2024-02-15T11:20:00Z'
  },
  {
    id: 'prop_3',
    title: 'Premium 4BHK Villa in Koregaon Park',
    type: 'Villa',
    price: 65000000,
    priceType: 'buy',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
    area: '4200',
    bedrooms: 4,
    bathrooms: 5,
    amenities: ['Private Pool', 'Garden', 'Smart Home', 'Home Theatre'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80'
    ],
    locationScore: 9.5,
    scoreBreakdown: { connectivity: 9.0, lifestyle: 9.8, safety: 9.5, environment: 9.7 },
    status: 'approved',
    builderId: 'bldr_2',
    createdAt: '2024-01-22T09:30:00Z'
  },
  {
    id: 'prop_4',
    title: 'Tech Park Adjacent 2BHK',
    type: 'Flat',
    price: 8500000,
    priceType: 'buy',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411057',
    area: '1050',
    bedrooms: 2,
    bathrooms: 2,
    amenities: ['Coworking Space', 'Gym', 'Park', 'EV Charging'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80'
    ],
    locationScore: 8.0,
    scoreBreakdown: { connectivity: 8.5, lifestyle: 7.5, safety: 8.2, environment: 7.8 },
    status: 'approved',
    builderId: 'bldr_2',
    createdAt: '2024-03-05T14:15:00Z'
  },
  {
    id: 'prop_5',
    title: 'Golf Course Bungalow',
    type: 'Bungalow',
    price: 120000000,
    priceType: 'buy',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110021',
    area: '6000',
    bedrooms: 5,
    bathrooms: 6,
    amenities: ['Golf Course Facing', 'Jacuzzi', 'Basement Parking', 'Wine Cellar'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1613490908592-15f187a54401?w=800&q=80',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80'
    ],
    videoUrl: 'https://example.com/video',
    locationScore: 9.8,
    scoreBreakdown: { connectivity: 9.5, lifestyle: 10, safety: 9.8, environment: 9.9 },
    status: 'approved',
    builderId: 'bldr_3',
    createdAt: '2024-02-28T16:45:00Z'
  },
  {
    id: 'prop_6',
    title: 'Modern Metro-Connected 3BHK',
    type: 'Flat',
    price: 18500000,
    priceType: 'buy',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110017',
    area: '1600',
    bedrooms: 3,
    bathrooms: 3,
    amenities: ['Club House', 'Tennis Court', 'High Speed Elevators'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80'
    ],
    locationScore: 8.7,
    scoreBreakdown: { connectivity: 9.8, lifestyle: 8.5, safety: 8.2, environment: 8.3 },
    status: 'approved',
    builderId: 'bldr_3',
    createdAt: '2024-03-10T10:10:00Z'
  },
  {
    id: 'prop_7',
    title: 'Spacious Agricultural Land',
    type: 'Agricultural Land',
    price: 5500000,
    priceType: 'buy',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440001',
    area: '435600', // 10 acres in sqft approx
    bedrooms: 0,
    bathrooms: 0,
    amenities: ['Water Well', 'Fencing', 'Main Road Access'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&q=80'
    ],
    locationScore: 6.5,
    scoreBreakdown: { connectivity: 6.0, lifestyle: 4.0, safety: 7.0, environment: 9.0 },
    status: 'approved',
    builderId: 'bldr_4',
    createdAt: '2024-01-18T13:20:00Z'
  },
  {
    id: 'prop_8',
    title: 'Developed NA Plot for Villa',
    type: 'Plot',
    price: 3200000,
    priceType: 'buy',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440015',
    area: '2000',
    bedrooms: 0,
    bathrooms: 0,
    amenities: ['Gated Community', 'Concrete Roads', 'Street Lights'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1524813686514-a57563d77965?w=800&q=80',
      'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=800&q=80'
    ],
    locationScore: 7.8,
    scoreBreakdown: { connectivity: 8.0, lifestyle: 7.5, safety: 8.2, environment: 7.5 },
    status: 'approved',
    builderId: 'bldr_4',
    createdAt: '2024-03-12T09:45:00Z'
  },
  {
    id: 'prop_9',
    title: 'Hill View 2BHK Weekend Home',
    type: 'Flat',
    price: 4500000,
    priceType: 'buy',
    city: 'Nashik',
    state: 'Maharashtra',
    pincode: '422003',
    area: '900',
    bedrooms: 2,
    bathrooms: 2,
    amenities: ['Hill View', 'Balcony', 'Parking', 'Garden'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80',
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80'
    ],
    locationScore: 8.2,
    scoreBreakdown: { connectivity: 7.5, lifestyle: 7.8, safety: 8.0, environment: 9.5 },
    status: 'approved',
    builderId: 'bldr_2',
    createdAt: '2024-02-05T12:00:00Z'
  },
  {
    id: 'prop_10',
    title: 'Luxury Farmhouse with Vineyard',
    type: 'Villa',
    price: 45000000,
    priceType: 'buy',
    city: 'Nashik',
    state: 'Maharashtra',
    pincode: '422222',
    area: '5000',
    bedrooms: 4,
    bathrooms: 4,
    amenities: ['Vineyard', 'Infinity Pool', 'Staff Quarters', 'Solar Power'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80',
      'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80'
    ],
    locationScore: 8.9,
    scoreBreakdown: { connectivity: 7.8, lifestyle: 8.5, safety: 9.0, environment: 10.0 },
    status: 'approved',
    builderId: 'bldr_2',
    createdAt: '2024-01-30T10:30:00Z'
  },
  {
    id: 'prop_11',
    title: 'Budget 1BHK near Station',
    type: 'Flat',
    price: 2500000,
    priceType: 'buy',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400092',
    area: '500',
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['Security', 'Lift', 'Water Supply'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80'
    ],
    locationScore: 7.2,
    scoreBreakdown: { connectivity: 9.5, lifestyle: 6.5, safety: 7.0, environment: 5.8 },
    status: 'approved',
    builderId: 'bldr_1',
    createdAt: '2024-03-01T08:15:00Z'
  },
  {
    id: 'prop_12',
    title: 'Pending Approval Commercial Shop',
    type: 'Plot', // using Plot for commercial space based on available types, or could add commercial
    price: 8500000,
    priceType: 'buy',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    area: '400',
    bedrooms: 0,
    bathrooms: 1,
    amenities: ['Main Road Facing', 'High Footfall', 'Parking'],
    
    location: {
      lat: 18.5204,
      lng: 73.8567,
      address: 'High Street',
      locality: 'Downtown',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001'
    },
    photos: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80'
    ],
    locationScore: 9.0,
    scoreBreakdown: { connectivity: 10.0, lifestyle: 8.0, safety: 9.0, environment: 9.0 },
    status: 'pending',
    builderId: 'bldr_3',
    createdAt: '2024-03-15T16:00:00Z'
  }
];

export const mockDeals: Deal[] = [
  {
    id: 'deal_1',
    propertyId: 'prop_1',
    buyerId: 'byr_1',
    builderId: 'bldr_1',
    status: 'active',
    currentPrice: 34500000,
    welcomeHigherBids: false,
    createdAt: '2024-03-10T10:00:00Z',
    messages: [
      { id: 'msg_1', senderId: 'byr_1', senderRole: 'buyer', content: 'Hi, I am interested in this flat but slightly out of budget.', timestamp: '2024-03-10T10:05:00Z', type: 'text' },
      { id: 'msg_2', senderId: 'byr_1', senderRole: 'buyer', content: '34000000', timestamp: '2024-03-10T10:06:00Z', type: 'offer' },
      { id: 'msg_3', senderId: 'bldr_1', senderRole: 'builder', content: 'Thank you for your interest. The best we can do is 3.45 Cr.', timestamp: '2024-03-11T09:00:00Z', type: 'text' },
      { id: 'msg_4', senderId: 'bldr_1', senderRole: 'builder', content: '34500000', timestamp: '2024-03-11T09:01:00Z', type: 'offer' },
    ]
  },
  {
    id: 'deal_2',
    propertyId: 'prop_3',
    buyerId: 'byr_2',
    builderId: 'bldr_2',
    status: 'finalized',
    currentPrice: 62000000,
    welcomeHigherBids: false,
    createdAt: '2024-02-01T14:20:00Z',
    messages: [
      { id: 'msg_5', senderId: 'byr_2', senderRole: 'buyer', content: '62000000', timestamp: '2024-02-05T11:00:00Z', type: 'offer' },
      { id: 'msg_6', senderId: 'bldr_2', senderRole: 'builder', content: 'Offer accepted. Let us proceed with paperwork.', timestamp: '2024-02-06T10:30:00Z', type: 'text' }
    ]
  },
  {
    id: 'deal_3',
    propertyId: 'prop_9',
    buyerId: 'byr_1',
    builderId: 'bldr_2',
    status: 'rejected',
    currentPrice: 4000000,
    welcomeHigherBids: true,
    createdAt: '2024-03-01T09:00:00Z',
    messages: [
      { id: 'msg_7', senderId: 'byr_1', senderRole: 'buyer', content: '4000000', timestamp: '2024-03-01T09:05:00Z', type: 'offer' },
      { id: 'msg_8', senderId: 'bldr_2', senderRole: 'builder', content: 'Sorry, this is too low.', timestamp: '2024-03-02T10:00:00Z', type: 'text' }
    ]
  },
  {
    id: 'deal_4',
    propertyId: 'prop_6',
    buyerId: 'byr_3',
    builderId: 'bldr_3',
    status: 'active',
    currentPrice: 18000000,
    welcomeHigherBids: false,
    createdAt: '2024-03-12T15:30:00Z',
    messages: [
      { id: 'msg_9', senderId: 'byr_3', senderRole: 'buyer', content: '18000000', timestamp: '2024-03-12T15:35:00Z', type: 'offer' }
    ]
  },
  {
    id: 'deal_5',
    propertyId: 'prop_4',
    buyerId: 'byr_2',
    builderId: 'bldr_2',
    status: 'active',
    currentPrice: 8300000,
    welcomeHigherBids: true,
    createdAt: '2024-03-14T11:00:00Z',
    messages: [
      { id: 'msg_10', senderId: 'byr_2', senderRole: 'buyer', content: '8300000', timestamp: '2024-03-14T11:05:00Z', type: 'offer' }
    ]
  }
];

export const mockNotifications: Notification[] = [
  { id: 'not_1', userId: 'byr_1', type: 'deal', title: 'New Offer Received', body: 'Builder has countered your offer on Seaview 3BHK.', link: '/buyer/deal/deal_1', isRead: false, createdAt: '2024-03-11T09:05:00Z' },
  { id: 'not_2', userId: 'byr_2', type: 'deal', title: 'Deal Finalized', body: 'Congratulations! Your offer on Premium 4BHK Villa was accepted.', link: '/buyer/deal/deal_2', isRead: true, createdAt: '2024-02-06T10:35:00Z' },
  { id: 'not_3', userId: 'bldr_1', type: 'deal', title: 'New Deal Room Opened', body: 'Priya Kiran started an offer on Seaview 3BHK.', link: '/builder/deal/deal_1', isRead: false, createdAt: '2024-03-10T10:02:00Z' },
  { id: 'not_4', userId: 'byr_1', type: 'listing', title: 'New Property Alert', body: 'A new property matching your preferences was added in Mumbai.', link: '/property/prop_11', isRead: false, createdAt: '2024-03-01T08:30:00Z' },
  { id: 'not_5', userId: 'bldr_3', type: 'system', title: 'Profile Verification', body: 'Your GST details are pending verification.', link: '/builder/profile', isRead: true, createdAt: '2024-01-15T10:00:00Z' },
  { id: 'not_6', userId: 'byr_3', type: 'price', title: 'Price Drop Alert', body: 'The price for Modern Metro-Connected 3BHK has dropped by 5%.', link: '/property/prop_6', isRead: false, createdAt: '2024-03-11T12:00:00Z' },
  { id: 'not_7', userId: 'bldr_4', type: 'listing', title: 'Listing Approved', body: 'Your listing "Developed NA Plot" is now live.', link: '/property/prop_8', isRead: true, createdAt: '2024-03-12T10:00:00Z' },
  { id: 'not_8', userId: 'byr_2', type: 'deal', title: 'Offer Sent', body: 'Your offer of 8.3 Cr on Tech Park Adjacent 2BHK was sent.', link: '/buyer/deal/deal_5', isRead: true, createdAt: '2024-03-14T11:06:00Z' },
  { id: 'not_9', userId: 'bldr_2', type: 'deal', title: 'Offer Rejected', body: 'You rejected an offer on Hill View 2BHK.', link: '/builder/deal/deal_3', isRead: true, createdAt: '2024-03-02T10:05:00Z' },
  { id: 'not_10', userId: 'admin', type: 'system', title: 'New User Registration', body: 'A new builder has registered and requires verification.', link: '/admin/users', isRead: false, createdAt: '2024-03-15T09:00:00Z' }
];
