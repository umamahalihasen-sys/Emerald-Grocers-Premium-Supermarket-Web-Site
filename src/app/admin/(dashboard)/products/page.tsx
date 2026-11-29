import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockCategories, mockProducts } from '@/lib/mock-data';
import ProductManagementClient from '@/components/admin/ProductManagementClient';

export default async function AdminProductsPage() {
  const [products, categories, totalCount] = await Promise.all([
    safeQuery(
      'admin-products:list',
      prisma.product.findMany({
        include: { category: true },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
      mockProducts.slice(0, 10),
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'admin-products:categories',
      prisma.category.findMany({
        orderBy: { name: 'asc' },
      }),
      mockCategories,
      { useFallbackWhenEmpty: true }
    ),
    safeQuery('admin-products:count', prisma.product.count(), mockProducts.length),
  ]);

  return (
    <Suspense fallback={<div className="p-8 text-center text-forest font-serif">Loading products manager...</div>}>
      <ProductManagementClient
        initialProducts={products as any}
        categories={categories as any}
        totalProductsCount={totalCount}
      />
    </Suspense>
  );
}