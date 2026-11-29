import React from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockCategoriesWithCounts } from '@/lib/mock-data';
import CategoryManagementClient from '@/components/admin/CategoryManagementClient';

export default async function AdminCategoriesPage() {
  const categories = await safeQuery(
    'admin-categories:list',
    prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    }),
    mockCategoriesWithCounts,
    { useFallbackWhenEmpty: true }
  );

  return <CategoryManagementClient initialCategories={categories as any} />;
}