import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();

    const [
      totalProducts,
      totalCategories,
      activeOffers,
      featuredProducts,
      unavailableProducts,
      unreadMessages,
      recentProducts,
      recentActivities,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.offer.count({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
        },
      }),
      prisma.product.count({ where: { isFeatured: true } }),
      prisma.product.count({ where: { availabilityStatus: 'Currently Unavailable' } }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.product.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      prisma.adminActivity.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { name: true, email: true } } },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalProducts,
        totalCategories,
        activeOffers,
        featuredProducts,
        unavailableProducts,
        unreadMessages,
      },
      recentProducts,
      recentActivities,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Failed to fetch statistics' }, { status: 500 });
  }
}
