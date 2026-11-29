import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { mockOffers } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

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

    try {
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
    } catch (dbError) {
      console.warn(
        '[demo-data] /api/offers falling back to mock data.',
        dbError instanceof Error ? dbError.message : dbError
      );

      return NextResponse.json({
        offers: admin ? mockOffers : mockOffers.filter((offer) => offer.isActive),
        demo: true,
      });
    }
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

    if (!productId || !originalPrice || !discountedPrice) {
      return NextResponse.json({ error: 'Product ID, original price and discounted price are required.' }, { status: 400 });
    }

    if (discountedPrice >= originalPrice) {
      return NextResponse.json({ error: 'Discounted price must be lower than original price.' }, { status: 400 });
    }

    const now = new Date();
    const offerStart = startDate ? new Date(startDate) : now;
    const offerEnd = endDate ? new Date(endDate) : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (offerEnd < offerStart) {
      return NextResponse.json({ error: 'Offer end date cannot be before start date.' }, { status: 400 });
    }

    const offer = await prisma.offer.create({
      data: {
        productId,
        originalPrice: Number(originalPrice),
        discountedPrice: Number(discountedPrice),
        startDate: offerStart,
        endDate: offerEnd,
        isActive: isActive !== false,
      },
    });

    // Sync product previous/discounted price
    await prisma.product.update({
      where: { id: productId },
      data: {
        previousPrice: Number(originalPrice),
        price: Number(discountedPrice),
      },
    }).catch(() => {});

    return NextResponse.json({ offer, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating offer:', error);
    return NextResponse.json({ error: 'Failed to create offer' }, { status: 500 });
  }
}
