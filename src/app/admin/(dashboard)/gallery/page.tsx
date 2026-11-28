import React from 'react';
import { prisma } from '@/lib/prisma';
import GalleryManagementClient from '@/components/admin/GalleryManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const images = await prisma.galleryImage.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });

  return <GalleryManagementClient initialImages={images as any} />;
}
