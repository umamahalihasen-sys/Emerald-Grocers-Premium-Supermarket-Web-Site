import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentAdmin } from '@/lib/auth';
import { mockMessages } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter'); // 'unread' | 'all'

    const where: any = {};
    if (filter === 'unread') {
      where.isRead = false;
    }

    try {
      const messages = await prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      const unreadCount = await prisma.contactMessage.count({
        where: { isRead: false },
      });

      return NextResponse.json({ messages, unreadCount });
    } catch (dbError) {
      console.warn(
        '[demo-data] /api/messages falling back to mock data.',
        dbError instanceof Error ? dbError.message : dbError
      );

      return NextResponse.json({
        messages: filter === 'unread' ? mockMessages.filter((m) => !m.isRead) : mockMessages,
        unreadCount: mockMessages.filter((m) => !m.isRead).length,
        demo: true,
      });
    }
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Your name is required.' }, { status: 400 });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
      return NextResponse.json({ error: 'Subject is required.' }, { status: 400 });
    }

    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return NextResponse.json({ error: 'Message must be at least 5 characters long.' }, { status: 400 });
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        subject: subject.trim(),
        message: message.trim(),
        isRead: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been received by our store team.',
      id: saved.id,
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    return NextResponse.json(
      { error: 'Failed to process your message. Please try again or call our store directly.' },
      { status: 500 }
    );
  }
}
