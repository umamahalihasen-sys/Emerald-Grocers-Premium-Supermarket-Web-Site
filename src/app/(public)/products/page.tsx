import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import {
  mockCategories,
  mockProducts,
  mockSettings,
} from '@/lib/mock-data';
import ProductCatalogueClient from '@/components/public/ProductCatalogueClient';
import { Sparkles, ShoppingBag } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const [initialProducts, categories, totalCount, settings] = await Promise.all([
    safeQuery(
      'products:list',
      prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
        take: 12,
        orderBy: { createdAt: 'desc' },
      }),
      mockProducts.slice(0, 12),
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'products:categories',
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      }),
      mockCategories,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'products:count',
      prisma.product.count({ where: { isActive: true } }),
      mockProducts.length
    ),
    safeQuery(
      'products:settings',
      prisma.siteSettings.findUnique({ where: { id: 'default' } }),
      mockSettings
    ),
  ]);

  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');

  return (
    <div className="pb-20 space-y-10">
      {/* Page Header */}
      <section className="bg-forest-950 text-white py-12 lg:py-16 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-800 text-gold-300 border border-gold-400/30 mb-3">
            <ShoppingBag className="w-3.5 h-3.5 text-gold-400" />
            In-Store Product Catalogue
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
            Our Fresh Grocery Catalogue
          </h1>
          <p className="mt-3 text-sm sm:text-base text-cream-200/90 leading-relaxed font-light">
            Explore daily updated products, live prices in LKR, and active in-store availability. Visit our supermarket on Galle Road to make purchases.
          </p>
          </div>
        </div>
      </section>

      {/* Main Catalogue Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-center py-20 text-forest font-serif">Loading catalogue...</div>}>
          <ProductCatalogueClient
            initialProducts={initialProducts as any}
            categories={categories as any}
            totalProductsCount={totalCount}
            settingsNotice={settings?.noticeText}
            whatsapp={cleanWhatsapp}
          />
        </Suspense>
      </div>
    </div>
  );
}