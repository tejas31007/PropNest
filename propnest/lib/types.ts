export interface Property {
  id: string;
  title: string;
  type: string;
  price: number;
  priceType: 'buy' | 'rent';
  city: string;
  state: string;
  pincode: string;
  area: string;
  bedrooms: number;
  bathrooms: number;
  location: {
    lat: number;
    lng: number;
    address: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  amenities: string[];
  photos: string[];
  videoUrl?: string;
  panoramaUrl?: string;
  locationScore: number;
  scoreBreakdown: {
    connectivity: number;
    lifestyle: number;
    safety: number;
    environment: number;
  };
  status: 'pending' | 'approved' | 'booked' | 'rejected';
  builderId: string;
  createdAt: string;
}

export interface Builder {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  licenseNumber: string;
  aadhaarVerified: boolean;
  licenseVerified: boolean;
  gstVerified: boolean;
  profilePhoto: string;
  companyLogo: string;
  about: string;
  tagline: string;
  city: string;
  state: string;
  yearsInBusiness: number;
  totalListings: number;
  activeListings: number;
  rating: number;
  isVerified: boolean;
  verificationStatus: 'pending' | 'approved' | 'suspended';
}

export interface Buyer {
  id: string;
  name: string;
  email: string;
  phone: string;
  profilePhoto?: string;
  preferences?: {
    lookingTo: 'buy' | 'rent' | 'both';
    propertyTypes: string[];
    budgetMin: number;
    budgetMax: number;
    cities: string[];
  };
  savedProperties: string[];
  memberSince: string;
}

export interface Deal {
  id: string;
  propertyId: string;
  buyerId: string;
  builderId: string;
  status: 'active' | 'finalized' | 'rejected';
  currentPrice: number;
  messages: Message[];
  welcomeHigherBids: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderRole: 'buyer' | 'builder';
  content: string;
  timestamp: string;
  type: 'text' | 'offer';
}

export interface Notification {
  id: string;
  userId: string;
  type: 'deal' | 'listing' | 'price' | 'system';
  title: string;
  body: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}
