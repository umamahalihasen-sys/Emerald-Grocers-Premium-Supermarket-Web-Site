import React from 'react';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings = null;
  try {
    settings = await prisma.siteSettings.findUnique({
      where: { id: 'default' },
    });
  } catch (error) {
    console.error('Error fetching settings in layout:', error);
  }

  const safeSettings = settings || {
    supermarketName: 'Emerald Grocers',
    tagline: 'Premium Quality Everyday',
    phone: '+94 11 234 5678',
    whatsapp: '+94 77 123 4567',
    email: 'info@emeraldgrocers.lk',
    address: '142 Galle Road, Colombo 03, Sri Lanka',
    openingHours: 'Mon - Sun: 7:30 AM - 10:00 PM',
    mapUrl: 'https://maps.google.com/?q=Colombo+03+Sri+Lanka',
    facebookUrl: 'https://facebook.com',
    instagramUrl: 'https://instagram.com',
    noticeText: 'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.',
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar settings={safeSettings} />
      <main className="flex-grow">{children}</main>
      <Footer settings={safeSettings} />
    </div>
  );
}
