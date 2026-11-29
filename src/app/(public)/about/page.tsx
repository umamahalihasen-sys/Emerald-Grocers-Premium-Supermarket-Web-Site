import { MapPin, Award, Clock, HeartHandshake, Leaf } from 'lucide-react';
import GalleryLightbox from '@/components/public/GalleryLightbox';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockGalleryImages, mockSettings } from '@/lib/mock-data';
import PurchaseNoticeBanner from '@/components/public/PurchaseNoticeBanner';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [settings, galleryImages] = await Promise.all([
    safeQuery(
      'about:settings',
      prisma.siteSettings.findUnique({ where: { id: 'default' } }),
      mockSettings
    ),
    safeQuery(
      'about:gallery',
      prisma.galleryImage.findMany({
        where: { isActive: true },
        take: 4,
        orderBy: { displayOrder: 'asc' },
      }),
      mockGalleryImages.slice(0, 4),
      { useFallbackWhenEmpty: true }
    ),
  ]);

  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const aboutContent =
    settings?.aboutContent ||
    'Emerald Grocers was established with a singular vision: to bring freshness, superior quality, and unparalleled convenience to modern families. We partner with local organic farmers across the hill country and trusted global suppliers to ensure our aisles are filled with only the freshest produce, certified dairy, and everyday essentials. Our friendly in-store staff are committed to making every shopping trip pleasant and memorable.';
  const address = settings?.address || '142 Galle Road, Colombo 03, Sri Lanka';
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');

  return (
    <div className="pb-20 space-y-16">
      {/* Page Header */}
      <section className="bg-forest-950 text-white py-14 lg:py-18 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-800 text-gold-300 border border-gold-400/30 mb-3">
              <MapPin className="w-3.5 h-3.5 text-gold-400" />
              <span>Colombo Supermarket</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
              About Us
            </h1>
            <p className="mt-3 text-sm sm:text-base text-cream-200/90 leading-relaxed font-light">
              Discover the finest farm-fresh produce, artisanal bakery delights, pantry staples, and imported gourmet goods at Colombo's premier neighbourhood supermarket.
            </p>
          </div>
        </div>
      </section>

      {/* About Content Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white rounded-2xl p-8 lg:p-12 border border-cream-300 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mb-4">
            Our Story
          </h2>
          <p className="text-base sm:text-lg text-darkText/70 leading-relaxed mb-6">
            {aboutContent}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-forest-50 text-forest">
              <Leaf className="w-6 h-6 text-forest mb-3" />
              <h4 className="font-serif font-bold text-base text-forest">Fresh Daily</h4>
              <p className="text-xs text-forest-600">Handpicked produce each morning</p>
            </div>
            <div className="p-4 rounded-2xl bg-forest-50 text-forest">
              <Award className="w-6 h-6 text-forest mb-3" />
              <h4 className="font-serif font-bold text-base text-forest">Premium Quality</h4>
              <p className="text-xs text-forest-600">Certified and inspected</p>
            </div>
            <div className="p-4 rounded-2xl bg-forest-50 text-forest">
              <Clock className="w-6 h-6 text-forest mb-3" />
              <h4 className="font-serif font-bold text-base text-forest">Open Daily</h4>
              <p className="text-xs text-forest-600">7:30 AM - 10:00 PM</p>
            </div>
            <div className="p-4 rounded-2xl bg-forest-50 text-forest">
              <HeartHandshake className="w-6 h-6 text-forest mb-3" />
              <h4 className="font-serif font-bold text-base text-forest">Customer Care</h4>
              <p className="text-xs text-forest-600">Friendly service guaranteed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <GalleryLightbox images={galleryImages as any} />
    </div>
  );
}