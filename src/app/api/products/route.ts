import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { isDatabaseUnavailable } from '@/lib/db-safe';
import { queryMockProducts } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const categorySlug = searchParams.get('category') || '';
    const categoryId = searchParams.get('categoryId') || '';
    const sort = searchParams.get('sort') || 'newest';
    const featured = searchParams.get('featured');
    const available = searchParams.get('available');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '12', 10)));
    const skip = (page - 1) * limit;

    const admin = await getCurrentAdmin();
    const isClientAdmin = admin !== null && searchParams.get('admin') === 'true';

    // Build Prisma query filter
    const where: any = {
      ...(isClientAdmin ? {} : { isActive: true }),
    };

    if (search.trim()) {
      where.OR = [
        { name: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    } else if (categorySlug && categorySlug !== 'all') {
      where.category = { slug: categorySlug };
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (available === 'true') {
      where.availabilityStatus = 'Available';
    } else if (available === 'false') {
      where.availabilityStatus = 'Currently Unavailable';
    }

    // Determine sorting
    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price-asc') {
      orderBy = { price: 'asc' };
    } else if (sort === 'price-desc') {
      orderBy = { price: 'desc' };
    } else if (sort === 'name-asc') {
      orderBy = { name: 'asc' };
    } else if (sort === 'newest') {
      orderBy = { createdAt: 'desc' };
    }

    let products: unknown[] = [];
    let totalCount = 0;

    try {
      [products, totalCount] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: {
              select: { id: true, name: true, slug: true },
            },
          },
          orderBy,
          skip,
          take: limit,
        }),
        prisma.product.count({ where }),
      ]);
    } catch (dbError) {
      // Database unavailable (e.g. no DATABASE_URL on Vercel) - serve mock data
      console.warn(
        '[demo-data] /api/products falling back to the mock catalogue.',
        dbError instanceof Error ? dbError.message : dbError
      );

      const mockResult = queryMockProducts({
        search,
        categorySlug,
        categoryId,
        featured: featured === 'true',
        available:
          available === 'true' ? 'available' : available === 'false' ? 'unavailable' : 'all',
        sort,
        page,
        limit,
      });

      return NextResponse.json({
        products: mockResult.products,
        pagination: mockResult.pagination,
        demo: true,
      });
    }

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return NextResponse.json({ error: 'Valid price is required and cannot be negative.' }, { status: 400 });
    }

    const numPreviousPrice = previousPrice !== null && previousPrice !== undefined && previousPrice !== ''
      ? Number(previousPrice)
      : null;

    if (numPreviousPrice !== null && (isNaN(numPreviousPrice) || numPreviousPrice < 0)) {
      return NextResponse.json({ error: 'Previous price must be a valid positive number.' }, { status: 400 });
    }

    if (!categoryId) {
      return NextResponse.json({ error: 'Category is required.' }, { status: 400 });
    }

    // Verify category exists
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json({ error: 'Selected category does not exist.' }, { status: 400 });
    }

    let slug = slugify(name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        price: numPrice,
        previousPrice: numPreviousPrice,
        imageUrl: imageUrl || null,
        categoryId,
        availabilityStatus: availabilityStatus || 'Available',
        isFeatured: isFeatured === true,
        isActive: isActive !== false,
      },
      include: {
        category: true,
      },
    });

    // If previousPrice > price, automatically create Offer record
    if (numPreviousPrice && numPreviousPrice > numPrice) {
      const now = new Date();
      const nextMonth = new Date();
      nextMonth.setDate(now.getDate() + 30);
      await prisma.offer.create({
        data: {
          productId: product.id,
          originalPrice: numPreviousPrice,
          discountedPrice: numPrice,
          startDate: now,
          endDate: nextMonth,
          isActive: true,
        },
      }).catch(() => {});
    }

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'CREATE',
        entityType: 'PRODUCT',
        entityId: product.id,
        details: `Created product "${product.name}" with price ${product.price}`,
      },
    }).catch(() => {});

    return NextResponse.json({ product, success: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
