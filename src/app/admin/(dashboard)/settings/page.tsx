import React from 'react';
import { prisma } from '@/lib/prisma';
import SettingsManagementClient from '@/components/admin/SettingsManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  let settings = await prisma.siteSettings.findUnique({
    where: { id: 'default' },
  });

  if (!settings) {
    settings = await prisma.siteSettings.create({
      data: { id: 'default' },
    });
  }

  return <SettingsManagementClient initialSettings={settings as any} />;
}
