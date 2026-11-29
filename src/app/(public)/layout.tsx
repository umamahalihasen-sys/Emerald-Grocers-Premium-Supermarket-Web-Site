import React from 'react';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockSettings } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await safeQuery(
    'layout:settings',
    prisma.siteSettings.findUnique({
      where: { id: 'default' },
    }),
    mockSettings
  );

  const safeSettings = settings || mockSettings;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar settings={safeSettings} />
      <main className="flex-grow">{children}</main>
      <Footer settings={safeSettings} />
    </div>
  );
}
