import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';

    const admin = includeAll ? await getCurrentAdmin() : null;
    const now = new Date();

    const where: any = {};
    if (!admin) {
      where.isActive = true;
      where.startDate = { lte: now };
      where.endDate = { gte: now };
    }

    const offers = await prisma.offer.findMany({
      where,
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ offers });
  } catch (error) {
    console.error('Error fetching offers:', error);
    return NextResponse.json({ error: 'Failed to fetch offers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { productId, originalPrice, discountedPrice, startDate, endDate, isActive } = body;

    if (!productId) {
      return NextResponse.json({ error: 'Product is required.' }, { status: 400 });
    }

    const origPrice = Number(originalPrice);
    const discPrice = Number(discountedPrice);

    if (isNaN(origPrice) || origPrice <= 0) {
      return NextResponse.json({ error: 'Original price must be greater than zero.' }, { status: 400 });
    }

    if (isNaN(discPrice) || discPrice <= 0) {
      return NextResponse.json({ error: 'Discounted price must be greater than zero.' }, { status: 400 });
    }

    if (discPrice >= origPrice) {
      return NextResponse.json({ error: 'Discounted price must be strictly lower than the original price.' }, { status: 400 });
    }

    const start = new Date(startDate || Date.now());
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return NextResponse.json({ error: 'Valid start and end dates are required.' }, { status: 400 });
    }

    if (end < start) {
      return NextResponse.json({ error: 'Offer end date cannot be earlier than start date.' }, { status: 400 });
    }

    // Update product price & previousPrice as well so catalogue stays consistent!
    await prisma.product.update({
      where: { id: productId },
      data: {
        price: discPrice,
        previousPrice: origPrice,
      },
    });

    const offer = await prisma.offer.create({
      data: {
        productId,
        originalPrice: origPrice,
        discountedPrice: discPrice,
        startDate: start,
        endDate: end,
        isActive: isActive !== false,
      },
      include: {
        product: true,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'CREATE',
        entityType: 'OFFER',
        entityId: offer.id,
        details: `Created promotional offer for product "${offer.product.name}"`,
      },
    }).catch(() => {});

    return NextResponse.json({ offer, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating offer:', error);
    return NextResponse.json({ error: 'Failed to create offer' }, { status: 500 });
  }
}
