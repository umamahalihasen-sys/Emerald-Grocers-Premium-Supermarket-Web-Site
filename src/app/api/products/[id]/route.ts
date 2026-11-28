import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        offers: {
          where: { isActive: true },
          take: 1,
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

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
    const {
      name,
      description,
      price,
      previousPrice,
      imageUrl,
      categoryId,
      availabilityStatus,
      isFeatured,
      isActive,
    } = body;

    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (name && (typeof name !== 'string' || name.trim().length === 0)) {
      return NextResponse.json({ error: 'Product name cannot be empty.' }, { status: 400 });
    }

    const numPrice = price !== undefined ? Number(price) : existingProduct.price;
    if (isNaN(numPrice) || numPrice < 0) {
      return NextResponse.json({ error: 'Price must be a valid positive number.' }, { status: 400 });
    }

    const numPrevPrice =
      previousPrice !== undefined
        ? previousPrice === null || previousPrice === ''
          ? null
          : Number(previousPrice)
        : existingProduct.previousPrice;

    if (numPrevPrice !== null && (isNaN(numPrevPrice) || numPrevPrice < 0)) {
      return NextResponse.json({ error: 'Previous price must be a valid positive number.' }, { status: 400 });
    }

    let slug = existingProduct.slug;
    if (name && name.trim() !== existingProduct.name) {
      slug = slugify(name);
      const duplicate = await prisma.product.findFirst({
        where: { slug, id: { not: id } },
      });
      if (duplicate) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: name ? name.trim() : existingProduct.name,
        slug,
        description: description !== undefined ? description?.trim() || null : existingProduct.description,
        price: numPrice,
        previousPrice: numPrevPrice,
        imageUrl: imageUrl !== undefined ? imageUrl : existingProduct.imageUrl,
        categoryId: categoryId || existingProduct.categoryId,
        availabilityStatus: availabilityStatus || existingProduct.availabilityStatus,
        isFeatured: isFeatured !== undefined ? isFeatured : existingProduct.isFeatured,
        isActive: isActive !== undefined ? isActive : existingProduct.isActive,
      },
      include: {
        category: true,
      },
    });

    // Update associated offer if discount changed
    if (numPrevPrice && numPrevPrice > numPrice) {
      const activeOffer = await prisma.offer.findFirst({
        where: { productId: id, isActive: true },
      });
      if (activeOffer) {
        await prisma.offer.update({
          where: { id: activeOffer.id },
          data: {
            originalPrice: numPrevPrice,
            discountedPrice: numPrice,
          },
        });
      } else {
        const now = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(now.getDate() + 30);
        await prisma.offer.create({
          data: {
            productId: id,
            originalPrice: numPrevPrice,
            discountedPrice: numPrice,
            startDate: now,
            endDate: nextMonth,
            isActive: true,
          },
        });
      }
    }

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'PRODUCT',
        entityId: updated.id,
        details: `Updated product "${updated.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ product: updated, success: true });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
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
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Delete associated offers first
    await prisma.offer.deleteMany({ where: { productId: id } });
    const deleted = await prisma.product.delete({ where: { id } });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'DELETE',
        entityType: 'PRODUCT',
        entityId: id,
        details: `Deleted product "${deleted.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
