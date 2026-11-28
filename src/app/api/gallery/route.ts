import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';

    const admin = includeAll ? await getCurrentAdmin() : null;

    const images = await prisma.galleryImage.findMany({
      where: admin ? undefined : { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ images });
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
    const { title, description, imageUrl, displayOrder, isActive } = body;

    if (!title || !imageUrl) {
      return NextResponse.json({ error: 'Title and image are required.' }, { status: 400 });
    }

    const image = await prisma.galleryImage.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        imageUrl,
        displayOrder: Number(displayOrder) || 0,
        isActive: isActive !== false,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'CREATE',
        entityType: 'GALLERY',
        entityId: image.id,
        details: `Added gallery photo "${image.title}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ image, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error adding gallery image:', error);
    return NextResponse.json({ error: 'Failed to add gallery image' }, { status: 500 });
  }
}
