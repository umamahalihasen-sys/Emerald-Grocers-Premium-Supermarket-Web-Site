import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { title, description, imageUrl, displayOrder, isActive } = body;

    const existing = await prisma.galleryImage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Gallery image not found' }, { status: 404 });
    }

    const updated = await prisma.galleryImage.update({
      where: { id },
      data: {
        title: title ? title.trim() : existing.title,
        description: description !== undefined ? description?.trim() || null : existing.description,
        imageUrl: imageUrl || existing.imageUrl,
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : existing.displayOrder,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'GALLERY',
        entityId: id,
        details: `Updated gallery image "${updated.title}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ image: updated, success: true });
  } catch (error) {
    console.error('Error updating gallery image:', error);
    return NextResponse.json({ error: 'Failed to update gallery image' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const deleted = await prisma.galleryImage.delete({ where: { id } });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'DELETE',
        entityType: 'GALLERY',
        entityId: id,
        details: `Deleted gallery image "${deleted.title}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, message: 'Gallery image deleted' });
  } catch (error) {
    console.error('Error deleting gallery image:', error);
    return NextResponse.json({ error: 'Failed to delete gallery image' }, { status: 500 });
  }
}
