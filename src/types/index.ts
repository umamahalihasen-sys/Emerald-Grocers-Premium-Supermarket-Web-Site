export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | string;
  previousPrice: number | string | null;
  imageUrl: string | null;
  categoryId: string;
  category?: Category;
  availabilityStatus: 'Available' | 'Currently Unavailable' | string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  offers?: Offer[];
}

export interface Offer {
  id: string;
  productId: string;
  product?: Product;
  originalPrice: number | string;
  discountedPrice: number | string;
  startDate: Date | string;
  endDate: Date | string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GalleryImage {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface SiteSettings {
  id: string;
  supermarketName: string;
  tagline: string;
  logoUrl: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
  mapUrl: string;
  facebookUrl: string | null;
  instagramUrl: string | null;
  heroTitle: string;
  heroDescription: string;
  heroImageUrl: string | null;
  aboutContent: string;
  noticeText: string;
  updatedAt: Date | string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date | string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  activeOffers: number;
  featuredProducts: number;
  unavailableProducts: number;
  unreadMessages: number;
}
