import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './prisma';
import { isDatabaseUnavailable } from './db-safe';

const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'supermarket-emerald-grocers-secure-jwt-key-2026'
);

const COOKIE_NAME = 'admin_session';

export interface AdminPayload {
  id: string;
  email: string;
  name: string;
}

/**
 * Create a signed JWT session token valid for 7 days
 */
export async function createSessionToken(payload: AdminPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY);
}

/**
 * Verify and decode session token
 */
export async function verifySessionToken(token: string): Promise<AdminPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return {
      id: payload.id as string,
      email: payload.email as string,
      name: payload.name as string,
    };
  } catch {
    return null;
  }
}

/**
 * Get current authenticated admin from cookies
 */
export async function getCurrentAdmin(): Promise<AdminPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  // Verify admin still exists in database
  try {
    const admin = await prisma.admin.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, name: true },
    });

    return admin;
  } catch (error) {
    // Demo mode: the database is not configured, so trust the signed token.
    if (isDatabaseUnavailable(error)) {
      return payload;
    }
    throw error;
  }
}

/**
 * Require admin authentication for Server Actions or Route Handlers
 */
export async function requireAdmin(): Promise<AdminPayload> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error('Unauthorized');
  }
  return admin;
}

// In-Memory Rate Limiter for Login and Contact Form
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

export function checkRateLimit(key: string, maxAttempts = 5, windowMs = 15 * 60 * 1000): { success: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || record.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: maxAttempts - 1 };
  }

  if (record.count >= maxAttempts) {
    return { success: false, remaining: 0 };
  }

  record.count += 1;
  return { success: true, remaining: maxAttempts - record.count };
}
