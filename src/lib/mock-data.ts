import raw from '../../data/mock-data.json';
import type {
  Category,
  ContactMessage,
  GalleryImage,
  Offer,
  Product,
  SiteSettings,
} from '@/types';

/**
 * Mock / demo data layer.
 *
 * The JSON file at `data/mock-data.json` is the single source of truth for the
 * demo catalogue. It is used in two places:
 *
 *   1. `scripts/seed-mock.js` – to populate a real database (SQLite or Postgres)
 *   2. `src/lib/db-safe.ts`   – as a fallback when the database is unreachable
 *
 * This means the public website always renders a complete catalogue, even on a
 * fresh Vercel deployment with no database configured.
 */

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const daysAgo = (days: number) => new Date(NOW - days * DAY);
const daysFromNow = (days: number) => new Date(NOW + days * DAY);

export const mockSettings: SiteSettings = {
  id: 'default',
  supermarketName: raw.settings.supermarketName,
  tagline: raw.settings.tagline,
  logoUrl: raw.settings.logoUrl || null,
  phone: raw.settings.phone,
  whatsapp: raw.settings.whatsapp,
  email: raw.settings.email,
  address: raw.settings.address,
  openingHours: raw.settings.openingHours,
  mapUrl: raw.settings.mapUrl,
  facebookUrl: raw.settings.facebookUrl || null,
  instagramUrl: raw.settings.instagramUrl || null,
  heroTitle: raw.settings.heroTitle,
  heroDescription: raw.settings.heroDescription,
  heroImageUrl: raw.settings.heroImageUrl || null,
  aboutContent: raw.settings.aboutContent,
  noticeText: raw.settings.noticeText,
  updatedAt: new Date(NOW),
};

export const mockCategories: Category[] = raw.categories.map((category, index) => ({
  id: `cat_${category.slug}`,
  name: category.name,
  slug: category.slug,
  description: category.description,
  imageUrl: category.imageUrl,
  isActive: true,
  createdAt: daysAgo(90 - index),
  updatedAt: daysAgo(90 - index),
}));

const categoryBySlug = new Map(mockCategories.map((category) => [category.slug, category]));

export const mockProducts: Product[] = raw.products.map((product, index) => {
  const category = categoryBySlug.get(product.categorySlug) ?? mockCategories[0];

  return {
    id: `prod_${product.slug}`,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    previousPrice: product.previousPrice,
    imageUrl: product.imageUrl,
    categoryId: category.id,
    category,
    availabilityStatus: product.availabilityStatus,
    isFeatured: product.isFeatured,
    isActive: true,
    createdAt: daysAgo(index),
    updatedAt: daysAgo(index),
  };
});

export const mockCategoriesWithCounts = mockCategories.map((category) => ({
  ...category,
  _count: {
    products: mockProducts.filter(
      (product) => product.categoryId === category.id && product.isActive
    ).length,
  },
}));

export const mockFeaturedProducts = mockProducts
  .filter((product) => product.isFeatured)
  .slice(0, 8);

export const mockOffers: Offer[] = mockProducts
  .filter(
    (product) =>
      typeof product.previousPrice === 'number' && product.previousPrice > Number(product.price)
  )
  .map((product, index) => ({
    id: `offer_${product.slug}`,
    productId: product.id,
    product,
    originalPrice: product.previousPrice as number,
    discountedPrice: Number(product.price),
    startDate: daysAgo(7),
    endDate: daysFromNow(21),
    isActive: true,
    createdAt: daysAgo(index),
    updatedAt: daysAgo(index),
  }));

export const mockGalleryImages: GalleryImage[] = raw.gallery
  .map((image, index) => ({
    id: `gallery_${image.displayOrder || index + 1}`,
    title: image.title,
    description: image.description,
    imageUrl: image.imageUrl,
    displayOrder: image.displayOrder,
    isActive: true,
    createdAt: daysAgo(index),
    updatedAt: daysAgo(index),
  }))
  .sort((a, b) => a.displayOrder - b.displayOrder);

export const mockMessages: ContactMessage[] = raw.messages.map((message, index) => ({
  id: `msg_${index + 1}`,
  name: message.name,
  email: message.email,
  phone: message.phone,
  subject: message.subject,
  message: message.message,
  isRead: message.isRead,
  createdAt: daysAgo(message.daysAgo),
}));

export interface MockProductQuery {
  search?: string;
  categorySlug?: string;
  categoryId?: string;
  featured?: boolean;
  available?: 'available' | 'unavailable' | 'all';
  sort?: string;
  page?: number;
  limit?: number;
}

/**
 * Mirrors the filtering/sorting/pagination performed by `/api/products`
 * so the catalogue keeps working without a database.
 */
export function queryMockProducts(query: MockProductQuery = {}) {
  const {
    search = '',
    categorySlug,
    categoryId,
    featured,
    available = 'all',
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const searchTerm = search.trim().toLowerCase();

  let items = mockProducts.filter((product) => product.isActive);

  if (searchTerm) {
    items = items.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm) ||
        (product.description ?? '').toLowerCase().includes(searchTerm)
    );
  }

  if (categoryId) {
    items = items.filter((product) => product.categoryId === categoryId);
  } else if (categorySlug && categorySlug !== 'all') {
    items = items.filter((product) => product.category?.slug === categorySlug);
  }

  if (featured) {
    items = items.filter((product) => product.isFeatured);
  }

  if (available === 'available') {
    items = items.filter((product) => product.availabilityStatus === 'Available');
  } else if (available === 'unavailable') {
    items = items.filter((product) => product.availabilityStatus !== 'Available');
  }

  const sorted = [...items];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
      break;
    case 'price-desc':
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
      break;
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name-desc':
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    default:
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  const safeLimit = Math.max(1, Math.min(100, limit));
  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * safeLimit;

  return {
    products: sorted.slice(skip, skip + safeLimit),
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalCount,
      totalPages,
      hasMore: safePage < totalPages,
    },
  };
}

/** Demo admin credentials used when no database is available. */
export const mockAdmin = {
  id: 'admin_demo',
  name: 'Supermarket Manager',
  email: 'admin@emeraldgrocers.lk',
  password: 'Admin@123456',
};
