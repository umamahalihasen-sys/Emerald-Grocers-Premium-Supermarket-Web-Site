import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/auth';
import { isDatabaseUnavailable } from '@/lib/db-safe';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // Rate limit: 5 contact messages per 10 mins per IP
    const rateLimit = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'You have sent multiple messages recently. Please wait a few minutes before submitting again.' },
        { status: 429 }
      );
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

    try {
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
    } catch (dbError) {
      // Demo mode: accept the message so the form works, but don't persist to DB
      console.warn(
        '[demo-data] Contact message not persisted (no database).',
        dbError instanceof Error ? dbError.message : dbError
      );

      return NextResponse.json({
        success: true,
        demo: true,
        message:
          'Thank you! Your message was received. (Demo mode: connect a database to store messages permanently.)',
      });
    }
  } catch (error) {
    console.error('Contact submission error:', error);
    return NextResponse.json(
      { error: 'Failed to process your message. Please try again or call our store directly.' },
      { status: 500 }
    );
  }
}
