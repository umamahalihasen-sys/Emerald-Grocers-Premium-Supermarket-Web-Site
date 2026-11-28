import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import ProductManagementClient from '@/components/admin/ProductManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const [products, categories, totalCount] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
    }),
    prisma.product.count(),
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
