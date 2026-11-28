import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: 'default' },
    });

    if (!settings) {
      // Default fallback
      const created = await prisma.siteSettings.create({
        data: { id: 'default' },
      });
      return NextResponse.json({ settings: created });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error fetching site settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      supermarketName,
      tagline,
      logoUrl,
      phone,
      whatsapp,
      email,
      address,
      openingHours,
      mapUrl,
      facebookUrl,
      instagramUrl,
      heroTitle,
      heroDescription,
      heroImageUrl,
      aboutContent,
      noticeText,
    } = body;

    const updated = await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {
        supermarketName: supermarketName?.trim() || undefined,
        tagline: tagline?.trim() || undefined,
        logoUrl: logoUrl !== undefined ? logoUrl : undefined,
        phone: phone?.trim() || undefined,
        whatsapp: whatsapp?.trim() || undefined,
        email: email?.trim() || undefined,
        address: address?.trim() || undefined,
        openingHours: openingHours?.trim() || undefined,
        mapUrl: mapUrl?.trim() || undefined,
        facebookUrl: facebookUrl !== undefined ? facebookUrl : undefined,
        instagramUrl: instagramUrl !== undefined ? instagramUrl : undefined,
        heroTitle: heroTitle?.trim() || undefined,
        heroDescription: heroDescription?.trim() || undefined,
        heroImageUrl: heroImageUrl !== undefined ? heroImageUrl : undefined,
        aboutContent: aboutContent?.trim() || undefined,
        noticeText: noticeText?.trim() || undefined,
      },
      create: {
        id: 'default',
        supermarketName: supermarketName?.trim() || 'Emerald Grocers',
        tagline: tagline?.trim() || 'Premium Quality Everyday',
        logoUrl: logoUrl || null,
        phone: phone?.trim() || '+94 11 234 5678',
        whatsapp: whatsapp?.trim() || '+94 77 123 4567',
        email: email?.trim() || 'info@emeraldgrocers.lk',
        address: address?.trim() || '142 Galle Road, Colombo 03, Sri Lanka',
        openingHours: openingHours?.trim() || 'Mon - Sun: 7:30 AM - 10:00 PM',
        mapUrl: mapUrl?.trim() || 'https://maps.google.com/?q=Colombo+03+Sri+Lanka',
        facebookUrl: facebookUrl || null,
        instagramUrl: instagramUrl || null,
        heroTitle: heroTitle?.trim() || 'Fresh, Premium & Handpicked for Your Family',
        heroDescription: heroDescription?.trim() || 'Discover the finest fresh produce, daily bakery, pantry staples, and gourmet selections at Colombo\'s premier neighbourhood supermarket.',
        heroImageUrl: heroImageUrl || null,
        aboutContent: aboutContent?.trim() || 'Emerald Grocers was established with a singular vision: to bring freshness, superior quality, and unparalleled convenience to modern families.',
        noticeText: noticeText?.trim() || 'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.',
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE',
        entityType: 'SETTINGS',
        entityId: 'default',
        details: 'Updated supermarket website settings',
      },
    }).catch(() => {});

    return NextResponse.json({ settings: updated, success: true });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
