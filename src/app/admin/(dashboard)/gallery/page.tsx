import React from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockGalleryImages } from '@/lib/mock-data';
import GalleryManagementClient from '@/components/admin/GalleryManagementClient';

export default async function AdminGalleryPage() {
  const images = await safeQuery(
    'admin-gallery:list',
    prisma.galleryImage.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    }),
    mockGalleryImages,
    { useFallbackWhenEmpty: true }
  );

  return <GalleryManagementClient initialImages={images as any} />;
}