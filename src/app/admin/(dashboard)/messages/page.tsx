import React from 'react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockMessages } from '@/lib/mock-data';
import MessagesManagementClient from '@/components/admin/MessagesManagementClient';

export default async function AdminMessagesPage() {
  const messages = await safeQuery(
    'admin-messages:list',
    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    mockMessages,
    { useFallbackWhenEmpty: true }
  );

  return <MessagesManagementClient initialMessages={messages as any} />;
}