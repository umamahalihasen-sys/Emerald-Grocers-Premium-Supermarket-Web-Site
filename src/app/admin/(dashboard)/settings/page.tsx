import React from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockSettings } from '@/lib/mock-data';
import SettingsManagementClient from '@/components/admin/SettingsManagementClient';

export default async function AdminSettingsPage() {
  const settings = await safeQuery(
    'admin-settings:record',
    prisma.siteSettings.findUnique({
      where: { id: 'default' },
    }),
    mockSettings
  );

  return <SettingsManagementClient initialSettings={settings as any} />;
}