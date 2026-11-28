import React from 'react';
import { prisma } from '@/lib/prisma';
import OfferManagementClient from '@/components/admin/OfferManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminOffersPage() {
  const [offers, products] = await Promise.all([
    prisma.offer.findMany({
      include: {
        product: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <OfferManagementClient
      initialOffers={offers as any}
      products={products as any}
    />
  );
}
