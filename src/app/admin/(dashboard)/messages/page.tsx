import React from 'react';
import { prisma } from '@/lib/prisma';
import MessagesManagementClient from '@/components/admin/MessagesManagementClient';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return <MessagesManagementClient initialMessages={messages as any} />;
}
