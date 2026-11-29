import React from 'react';
import { prisma } from '@/lib/prisma';
import OfferManagementClient from '@/components/admin/OfferManagementClient';

export default async function AdminOffersPage() {
  const offers = await prisma.offer.findMany({
    include: {
      product: {
        include: { category: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return <OfferManagementClient initialOffers={offers as any} products={products as any} />;
}