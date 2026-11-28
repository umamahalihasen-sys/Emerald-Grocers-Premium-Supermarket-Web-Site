import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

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
    const { name, description, imageUrl, isActive } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    const existingCategory = await prisma.category.findUnique({ where: { id } });
    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    let slug = existingCategory.slug;
    if (name.trim() !== existingCategory.name) {
      slug = slugify(name);
      const duplicate = await prisma.category.findFirst({
        where: { slug, id: { not: id } },
      });
      if (duplicate) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        imageUrl: imageUrl !== undefined ? imageUrl : existingCategory.imageUrl,
        isActive: isActive !== undefined ? isActive : existingCategory.isActive,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'CATEGORY',
        entityId: updated.id,
        details: `Updated category "${updated.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ category: updated, success: true });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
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

    // Safety check: prevent deleting category if products belong to it
    const productCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete category because it contains ${productCount} product(s). Please reassign or delete these products first.`,
        },
        { status: 400 }
      );
    }

    const deleted = await prisma.category.delete({ where: { id } });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'DELETE',
        entityType: 'CATEGORY',
        entityId: id,
        details: `Deleted category "${deleted.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
