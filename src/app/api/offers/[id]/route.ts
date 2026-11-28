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
    const { originalPrice, discountedPrice, startDate, endDate, isActive } = body;

    const existing = await prisma.offer.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
    }

    const origPrice = originalPrice !== undefined ? Number(originalPrice) : Number(existing.originalPrice);
    const discPrice = discountedPrice !== undefined ? Number(discountedPrice) : Number(existing.discountedPrice);

    if (isNaN(origPrice) || origPrice <= 0 || isNaN(discPrice) || discPrice <= 0) {
      return NextResponse.json({ error: 'Prices must be positive numbers.' }, { status: 400 });
    }

    if (discPrice >= origPrice) {
      return NextResponse.json({ error: 'Discounted price must be strictly lower than the original price.' }, { status: 400 });
    }

    const start = startDate ? new Date(startDate) : existing.startDate;
    const end = endDate ? new Date(endDate) : existing.endDate;

    if (end < start) {
      return NextResponse.json({ error: 'Offer end date cannot be earlier than start date.' }, { status: 400 });
    }

    const updated = await prisma.offer.update({
      where: { id },
      data: {
        originalPrice: origPrice,
        discountedPrice: discPrice,
        startDate: start,
        endDate: end,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
      include: {
        product: true,
      },
    });

    // Also update product prices to match
    await prisma.product.update({
      where: { id: existing.productId },
      data: {
        price: discPrice,
        previousPrice: origPrice,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'OFFER',
        entityId: id,
        details: `Updated offer for "${existing.product.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ offer: updated, success: true });
  } catch (error) {
    console.error('Error updating offer:', error);
    return NextResponse.json({ error: 'Failed to update offer' }, { status: 500 });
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
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!offer) {
      return NextResponse.json({ error: 'Offer not found' }, { status: 404 });
    }

    // Reset product's previousPrice when offer is removed
    await prisma.product.update({
      where: { id: offer.productId },
      data: {
        previousPrice: null,
      },
    }).catch(() => {});

    await prisma.offer.delete({ where: { id } });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'DELETE',
        entityType: 'OFFER',
        entityId: id,
        details: `Deleted offer for "${offer.product.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ success: true, message: 'Offer deleted' });
  } catch (error) {
    console.error('Error deleting offer:', error);
    return NextResponse.json({ error: 'Failed to delete offer' }, { status: 500 });
  }
}
