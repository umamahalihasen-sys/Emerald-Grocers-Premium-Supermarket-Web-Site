import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionToken, checkRateLimit } from '@/lib/auth';
import { isDatabaseUnavailable } from '@/lib/db-safe';
import { mockAdmin } from '@/lib/mock-data';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // Rate limit: 5 login attempts per 15 minutes per IP
    const rateLimit = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait 15 minutes before trying again.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let admin: { id: string; name: string; email: string; passwordHash: string } | null = null;
    let demoMode = false;

    try {
      admin = await prisma.admin.findUnique({
        where: { email: email.toLowerCase().trim() },
      });
    } catch (dbError) {
      if (!isDatabaseUnavailable(dbError)) throw dbError;

      // Demo mode: no database available. Accept the documented demo account.
      const demoEmail = (process.env.DEMO_ADMIN_EMAIL || mockAdmin.email).toLowerCase();
      const demoPassword = process.env.DEMO_ADMIN_PASSWORD || mockAdmin.password;

      if (email.toLowerCase() === demoEmail && password === demoPassword) {
        admin = {
          id: mockAdmin.id,
          name: mockAdmin.name,
          email: demoEmail,
          passwordHash: '',
        };
        demoMode = true;
      } else {
        return NextResponse.json(
          {
            error:
              'The database is not connected. Sign in with the demo account ' +
              `${demoEmail} / ${demoPassword} to explore the admin panel.`,
          },
          { status: 503 }
        );
      }
    }

    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email address or password.' },
        { status: 401 }
      );
    }

    if (!demoMode) {
      const isMatch = await bcrypt.compare(password, admin.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { error: 'Invalid email address or password.' },
          { status: 401 }
        );
      }
    }

    // Create session JWT token
    const token = await createSessionToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
    });

    if (!demoMode) {
      // Record activity log
      await prisma.adminActivity.create({
        data: {
          adminId: admin.id,
          action: 'LOGIN',
          entityType: 'AUTH',
          details: 'Admin logged in successfully',
        },
      }).catch(() => {});
    }

    // Set secure HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      demo: demoMode,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    });

    response.cookies.set({
      name: 'admin_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected authentication error occurred.' },
      { status: 500 }
    );
  }
}
