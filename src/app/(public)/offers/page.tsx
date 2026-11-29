import React from 'react';
import Link from 'next/link';
import { Tag, Sparkles, Image as ImageIcon, Store, Calendar, ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockGalleryImages, mockOffers, mockSettings } from '@/lib/mock-data';
import ProductCard from '@/components/public/ProductCard';
import GalleryLightbox from '@/components/public/GalleryLightbox';
import PurchaseNoticeBanner from '@/components/public/PurchaseNoticeBanner';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function OffersPage() {
  const now = new Date();

  const [activeOffers, galleryImages, settings] = await Promise.all([
    safeQuery(
      'offers:list',
      prisma.offer.findMany({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
        },
        include: {
          product: {
            include: { category: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      mockOffers,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'offers:gallery',
      prisma.galleryImage.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      mockGalleryImages,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'offers:settings',
      prisma.siteSettings.findUnique({ where: { id: 'default' } }),
      mockSettings
    ),
  ]);

  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');

  return (
    <div className="pb-20 space-y-16">
      {/* Page Header */}
      <section className="bg-forest-950 text-white py-14 lg:py-18 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-800 text-gold-300 border border-gold-400/30 mb-3">
              <Tag className="w-3.5 h-3.5 text-gold-400" />
              Special In-Store Offers & Supermarket Gallery
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
              Promotions & Supermarket Tour
            </h1>
            <p className="mt-3 text-sm sm:text-base text-cream-200/90 leading-relaxed font-light">
              Take advantage of seasonal price reductions on our fresh shelves, and explore real photographic impressions of our Colombo store.
            </p>
          </div>
        </div>
      </section>

      {/* Purchase Notice Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PurchaseNoticeBanner
          customNotice={settings?.noticeText}
          phone={settings?.phone}
          openingHours={settings?.openingHours}
        />
      </div>

      {/* SECTION A: SPECIAL OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-600 bg-gold-50 px-3 py-1 rounded-full border border-gold-200">
              Limited-Time Discounts
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
              Active In-Store Promotional Offers
            </h2>
            <p className="text-sm text-darkText/70 mt-1">
              Valid while promotional stocks last. All offers are redeemable during in-store checkout.
            </p>
          </div>

          <div className="text-xs text-forest-700 bg-cream-200 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-forest" />
            <span>Updated Daily by Store Management</span>
          </div>
        </div>

        {activeOffers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {activeOffers.map((offer: any) => (
              <ProductCard
                key={offer.id}
                product={offer.product}
                whatsapp={cleanWhatsapp}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-cream-300 p-8 max-w-lg mx-auto">
            <Tag className="w-12 h-12 text-forest/40 mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-forest">No Active Promotional Offers</h3>
            <p className="text-xs text-darkText/70 mt-1">
              New promotional deals are updated weekly. Check back soon or visit our full catalogue!
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-800"
            >
              <span>Explore Full Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* SECTION B: SUPERMARKET GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-cream-300">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
            Visual Experience
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
            Inside Our Supermarket & Aisles
          </h2>
          <p className="text-sm text-darkText/70 mt-1">
            Click on any photo to inspect high-resolution views of our departments, bakery counters, and fresh produce displays.
          </p>
        </div>

        <GalleryLightbox images={galleryImages as any} />
      </section>
    </div>
  );
}
