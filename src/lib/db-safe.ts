/**
 * Database resilience helpers.
 *
 * Every public read goes through `safeQuery`. If the database is missing,
 * misconfigured (e.g. a placeholder DATABASE_URL on Vercel), or simply empty
 * on a fresh deployment, the query transparently falls back to the mock
 * dataset in `src/lib/mock-data.ts`.
 *
 * Warnings are logged once per label so the Vercel function logs stay readable.
 */

const warned = new Set<string>();

function warnOnce(label: string, reason: string) {
  if (warned.has(label)) return;
  warned.add(label);
  console.warn(
    `[demo-data] "${label}" is unavailable (${reason}). Serving mock data instead. ` +
      'Add a valid DATABASE_URL to use the real database.'
  );
}

function describeError(error: unknown): string {
  if (error && typeof error === 'object') {
    const candidate = error as { code?: string; message?: string };
    if (candidate.code) return candidate.code;
    if (candidate.message) return candidate.message.split('\n')[0].slice(0, 120);
  }
  return 'query failed';
}

export interface SafeQueryOptions {
  /** Treat an empty array result as "no data" and use the fallback. */
  useFallbackWhenEmpty?: boolean;
}

export async function safeQuery<T>(
  label: string,
  query: Promise<T>,
  fallback: unknown,
  options: SafeQueryOptions = {}
): Promise<T> {
  try {
    const result = await query;

    if (options.useFallbackWhenEmpty && Array.isArray(result) && result.length === 0) {
      warnOnce(label, 'no rows');
      return fallback as T;
    }

    if (result === null || result === undefined) {
      warnOnce(label, 'no record');
      return fallback as T;
    }

    return result;
  } catch (error) {
    warnOnce(label, describeError(error));
    return fallback as T;
  }
}

/** True when the error looks like the database could not be reached. */
export function isDatabaseUnavailable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;

  const candidate = error as { code?: string; name?: string; message?: string };

  if (candidate.code && /^P1\d{3}$/.test(candidate.code)) return true;
  if (candidate.name && /PrismaClientInitializationError|PrismaClientKnownRequestError/i.test(candidate.name)) {
    return true;
  }
  if (candidate.message) {
    return /can't reach database server|database does not exist|ECONNREFUSED|ENOTFOUND|authentication failed/i.test(
      candidate.message
    );
  }

  return false;
}
