import React from 'react';
import Link from 'next/link';
import { 
  Store, 
  ShoppingBag, 
  Sparkles, 
  MapPin, 
  Clock, 
  Phone, 
  MessageCircle, 
  ChevronRight, 
  ShieldCheck, 
  Leaf, 
  Award, 
  Truck, 
  HeartHandshake,
  Tag,
  ArrowRight
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import {
  mockCategoriesWithCounts,
  mockFeaturedProducts,
  mockOffers,
  mockSettings,
} from '@/lib/mock-data';
import ProductCard from '@/components/public/ProductCard';
import CategoryCard from '@/components/public/CategoryCard';
import PurchaseNoticeBanner from '@/components/public/PurchaseNoticeBanner';
import { formatPrice, calculateDiscount } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, categories, featuredProducts, activeOffers] = await Promise.all([
    safeQuery(
      'home:settings',
      prisma.siteSettings.findUnique({ where: { id: 'default' } }),
      mockSettings
    ),
    safeQuery(
      'home:categories',
      prisma.category.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: { products: { where: { isActive: true } } },
          },
        },
        orderBy: { name: 'asc' },
      }),
      mockCategoriesWithCounts,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'home:featured-products',
      prisma.product.findMany({
        where: { isActive: true, isFeatured: true },
        include: { category: true },
        take: 8,
        orderBy: { updatedAt: 'desc' },
      }),
      mockFeaturedProducts,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'home:offers',
      prisma.offer.findMany({
        where: {
          isActive: true,
          startDate: { lte: new Date() },
          endDate: { gte: new Date() },
        },
        include: {
          product: {
            include: { category: true },
          },
        },
        take: 4,
        orderBy: { createdAt: 'desc' },
      }),
      mockOffers.slice(0, 4),
      { useFallbackWhenEmpty: true }
    ),
  ]);

  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const heroTitle = settings?.heroTitle || 'Fresh, Premium & Handpicked for Your Family';
  const heroDescription =
    settings?.heroDescription ||
    'Discover the finest farm-fresh produce, daily artisan bakery, pantry essentials, and gourmet selections at Colombo\'s premier neighbourhood supermarket.';
  const heroImageUrl =
    settings?.heroImageUrl ||
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1600';
  const address = settings?.address || '142 Galle Road, Colombo 03, Sri Lanka';
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[620px] sm:min-h-[580px] lg:min-h-[640px] flex items-center bg-forest-950 overflow-hidden text-white">
        {/* Background Image with overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImageUrl}
            alt="Supermarket Interior"
            className="w-full h-full object-cover object-center opacity-30 scale-105 animate-in fade-in duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-800/80 border border-gold-400/40 text-gold-300 text-xs font-semibold backdrop-blur-md shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>Colombo&apos;s Premier Food Hall & Grocery</span>
            </div>

            {/* Main Welcome Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-white leading-tight">
              {heroTitle}
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-cream-200/90 leading-relaxed font-light">
              {heroDescription}
            </p>

            {/* In-store reminder banner pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-forest-900/90 border border-forest-700/60 text-xs text-cream-300">
              <Store className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span>In-Store Shopping Only &bull; Online Ordering Not Supported</span>
            </div>

            {/* Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/products"
                className="inline-flex justify-center items-center gap-2.5 px-5 sm:px-6 py-3.5 min-h-12 rounded-xl bg-gold hover:bg-gold-600 text-forest-950 font-bold text-sm shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Browse Product Catalogue</span>
              </Link>

              <Link
                href="/contact"
                className="inline-flex justify-center items-center gap-2.5 px-5 sm:px-6 py-3.5 min-h-12 rounded-xl bg-forest-800/80 hover:bg-forest-700 text-cream-100 font-semibold text-sm border border-forest-600/60 transition-all backdrop-blur-sm"
              >
                <MapPin className="w-4 h-4 text-gold-400" />
                <span>Visit Our Supermarket</span>
              </Link>
            </div>

            {/* Key badges */}
            <div className="pt-6 border-t border-forest-800/80 grid grid-cols-1 min-[390px]:grid-cols-3 gap-3 sm:gap-4 text-xs text-cream-300">
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-gold-400" />
                <span>100% Fresh Produce</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-gold-400" />
                <span>Artisan Quality</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold-400" />
                <span>Open 7 Days</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PURCHASE NOTICE STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-10 relative z-20">
        <PurchaseNoticeBanner
          customNotice={settings?.noticeText}
          phone={phone}
          openingHours={openingHours}
        />
      </section>

      {/* 3. PRODUCT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
              Explore Our Aisles
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
              Browse by Department
            </h2>
            <p className="text-sm text-darkText/70 mt-1">
              Select any category to view available items and current in-store prices.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-gold-600 transition-colors self-start sm:self-end"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat: any) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-600 bg-gold-50 px-3 py-1 rounded-full border border-gold-200">
              Handpicked Selections
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
              Featured In-Store Products
            </h2>
            <p className="text-sm text-darkText/70 mt-1">
              Popular customer favorites, fresh harvests, and gourmet staples available today.
            </p>
          </div>

          <Link
            href="/products?featured=true"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-gold-600 transition-colors self-start sm:self-end"
          >
            <span>See All Featured</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featuredProducts.map((prod: any) => (
              <ProductCard key={prod.id} product={prod} whatsapp={cleanWhatsapp} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-cream-200">
            <p className="text-darkText/60">No featured products currently available.</p>
          </div>
        )}
      </section>

      {/* 5. SPECIAL PROMOTIONAL OFFERS */}
      {activeOffers.length > 0 && (
        <section className="bg-cream-200/60 py-16 border-y border-cream-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-forest-800 bg-gold/30 px-3 py-1 rounded-full">
                  Promotions & Savings
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
                  Active In-Store Offers
                </h2>
                <p className="text-sm text-darkText/70 mt-1">
                  Enjoy promotional discounts on selected groceries during your next visit.
                </p>
              </div>

              <Link
                href="/offers"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-gold-600 transition-colors self-start sm:self-end"
              >
                <span>All Offers & Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {activeOffers.map((offer: any) => (
                <ProductCard
                  key={offer.id}
                  product={offer.product}
                  whatsapp={cleanWhatsapp}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
            Our Commitment
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
            Why Shop at {supermarketName}?
          </h2>
          <p className="text-sm text-darkText/70 mt-1">
            We are dedicated to providing Colombo families with a superior supermarket experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-cream-300 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-forest-50 text-forest flex items-center justify-center mb-4">
              <Leaf className="w-6 h-6 text-forest" />
            </div>
            <h3 className="font-serif font-bold text-base text-forest mb-2">Direct Farm Freshness</h3>
            <p className="text-xs text-darkText/70 leading-relaxed">
              We source daily harvests from certified organic farms in Nuwara Eliya and the hill country, ensuring unmatched freshness on our shelves.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-cream-300 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center mb-4">
              <Award className="w-6 h-6 text-gold-600" />
            </div>
            <h3 className="font-serif font-bold text-base text-forest mb-2">Curated Gourmet Quality</h3>
            <p className="text-xs text-darkText/70 leading-relaxed">
              From European artisan cheeses and imported olive oils to genuine single-estate Ceylon tea, our aisles offer exceptional variety.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-cream-300 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-cream-200 text-forest flex items-center justify-center mb-4">
              <HeartHandshake className="w-6 h-6 text-forest" />
            </div>
            <h3 className="font-serif font-bold text-base text-forest mb-2">Warm Customer Care</h3>
            <p className="text-xs text-darkText/70 leading-relaxed">
              Our courteous floor staff and cashiers are trained to assist you warmly, pack groceries with care, and help with special requests.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-cream-300 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-forest" />
            </div>
            <h3 className="font-serif font-bold text-base text-forest mb-2">Extended Store Hours</h3>
            <p className="text-xs text-darkText/70 leading-relaxed">
              Open 7 days a week from 7:30 AM to 10:00 PM with convenient dedicated customer parking right on Galle Road.
            </p>
          </div>
        </div>
      </section>

      {/* 7. STORE INFORMATION & LOCATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-forest-900 text-cream-100 overflow-hidden shadow-xl border border-forest-800">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Info details */}
            <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-between space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-gold-300 bg-forest-800 px-3 py-1 rounded-full">
                  Visit Us Today
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-3">
                  Store Location & Hours
                </h2>
                <p className="text-sm text-cream-200/80 mt-2 leading-relaxed">
                  Conveniently situated on Galle Road, Colombo 03. Ample on-site customer parking and friendly assistance await you.
                </p>
              </div>

              <div className="space-y-4 pt-2 text-sm text-cream-200">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Physical Address</strong>
                    <span>{address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Opening Hours</strong>
                    <span>{openingHours} (Open Daily & Public Holidays)</span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Direct Telephone</strong>
                    <a href={`tel:${phone}`} className="hover:text-gold-300 transition-colors">
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-lg bg-forest-800 text-[#25D366] shrink-0 mt-0.5">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">WhatsApp Customer Desk</strong>
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#25D366] hover:underline"
                    >
                      {rawWhatsapp} (Inquire about product availability)
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=Hello%20Emerald%20Grocers`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-xs shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Chat on WhatsApp</span>
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-semibold text-xs transition-colors border border-forest-700"
                >
                  <span>Contact Form & Map</span>
                  <ChevronRight className="w-4 h-4 text-gold-400" />
                </Link>
              </div>
            </div>

            {/* Visual map preview / imagery */}
            <div className="relative min-h-[300px] lg:min-h-full bg-forest-950 flex flex-col justify-end p-8 overflow-hidden border-t lg:border-t-0 lg:border-l border-forest-800">
              <img
                src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=1000"
                alt="Store Aisles"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/60 to-transparent" />

              <div className="relative z-10 p-6 rounded-2xl bg-forest-900/90 border border-forest-700/80 backdrop-blur-md space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gold-300 uppercase tracking-wider">
                    Customer Experience
                  </span>
                  <span className="text-[11px] text-cream-400">Colombo 03</span>
                </div>
                <h4 className="text-lg font-serif font-bold text-white">
                  Visit {supermarketName}
                </h4>
                <p className="text-xs text-cream-200/80 leading-relaxed">
                  Our aisles are restocked multiple times a day with fresh dairy, greens, and bakery goods. We look forward to welcoming you in person!
                </p>
                <div className="pt-2 text-xs font-semibold text-gold-400">
                  Reminder: Purchases take place at our store checkout counters.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
