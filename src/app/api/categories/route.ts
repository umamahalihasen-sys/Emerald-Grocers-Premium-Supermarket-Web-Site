import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { mockCategoriesWithCounts } from '@/lib/mock-data';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get('all') === 'true';

    const admin = includeInactive ? await getCurrentAdmin() : null;

    let categories;

    try {
      categories = await prisma.category.findMany({
        where: admin ? undefined : { isActive: true },
        include: {
          _count: {
            select: {
              products: {
                where: admin ? undefined : { isActive: true },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
      });
    } catch (dbError) {
      console.warn(
        '[demo-data] /api/categories falling back to mock data.',
        dbError instanceof Error ? dbError.message : dbError
      );
      return NextResponse.json({ categories: mockCategoriesWithCounts, demo: true });
    }

    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, imageUrl, isActive } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }

    let slug = slugify(name);
    // Check if slug exists
    const existing = admin
      ? await prisma.category.findUnique({ where: { slug } })
      : categoryExistsInMock(name);

    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    if (admin) {
      const created = await prisma.category.create({
        data: {
          name: name.trim(),
          slug,
          description: description || null,
          imageUrl: imageUrl || null,
          isActive: isActive !== false,
        },
      });
      return NextResponse.json({ category: created });
    } else {
      // Demo mode: return a mock created category
      const mockCategory = {
        id: `cat_${slugify(name).toLowerCase()}`,
        name: name.trim(),
        slug,
        description: description || null,
        imageUrl: imageUrl || null,
        isActive: isActive !== false,
        _count: { products: 0 },
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return NextResponse.json({ category: mockCategory });
    }
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}

// Helper: check if category name exists in mock data
function categoryExistsInMock(name: string): boolean {
  const slug = slugify(name);
  return mockCategoriesWithCounts.some((cat) => cat.slug === slug || cat.name === name);
}
