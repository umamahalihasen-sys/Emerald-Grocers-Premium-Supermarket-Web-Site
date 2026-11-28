import React from 'react';
import { prisma } from '@/lib/prisma';
import CategoryManagementClient from '@/components/admin/CategoryManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return (
    <CategoryManagementClient initialCategories={categories as any} />
  );
}
