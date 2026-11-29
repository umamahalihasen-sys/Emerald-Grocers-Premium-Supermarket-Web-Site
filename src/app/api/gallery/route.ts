import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { mockGalleryImages } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';

    const admin = includeAll ? await getCurrentAdmin() : null;

    try {
      const images = await prisma.galleryImage.findMany({
        where: admin ? undefined : { isActive: true },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      });

      return NextResponse.json({ images });
    } catch (dbError) {
      console.warn(
        '[demo-data] /api/gallery falling back to mock data.',
        dbError instanceof Error ? dbError.message : dbError
      );

      return NextResponse.json({ images: mockGalleryImages, demo: true });
    }
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json({ error: 'Failed to fetch gallery' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, imageUrl, displayOrder } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
    }

    const image = await prisma.galleryImage.create({
      data: {
        title,
        description: description || null,
        imageUrl: imageUrl || '',
        displayOrder: displayOrder !== undefined ? displayOrder : 0,
        isActive: true,
      },
    });

    return NextResponse.json({ image, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating gallery image:', error);
    return NextResponse.json({ error: 'Failed to create gallery image' }, { status: 500 });
  }
}
