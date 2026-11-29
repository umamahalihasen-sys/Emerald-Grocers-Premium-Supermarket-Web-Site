/**
 * Selects the correct Prisma schema based on the DATABASE_URL.
 *
 * - If DATABASE_URL starts with postgres:// or postgresql://  -> PostgreSQL schema
 * - Otherwise (or when unset, e.g. local `npm install`)       -> SQLite schema
 *
 * This lets the same repo run SQLite locally and PostgreSQL on Vercel.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// Load .env when present so local commands pick the right schema.
// (On Vercel there is no .env; environment variables are already set.)
try {
  const { loadEnvConfig } = require('@next/env');
  loadEnvConfig(root);
} catch {
  // @next/env is not available in some minimal installs - ignore.
}

const schemaPath = path.join(root, 'prisma', 'schema.prisma');
const sqliteSchema = path.join(root, 'prisma', 'schema.sqlite.prisma');
const pgSchema = path.join(root, 'prisma', 'schema.postgresql.prisma');

const url = process.env.DATABASE_URL || '';
const isPostgres = url.startsWith('postgres://') || url.startsWith('postgresql://');
const source = isPostgres ? pgSchema : sqliteSchema;
const target = isPostgres ? 'postgresql' : 'sqlite';

let current = '';
try {
  current = fs.readFileSync(schemaPath, 'utf8');
} catch {
  current = '';
}

const match = current.match(/provider\s*=\s*"(sqlite|postgresql)"/);
const currentProvider = match ? match[1] : null;

if (currentProvider !== target) {
  fs.copyFileSync(source, schemaPath);
  console.log(`[prepare-prisma] Prisma schema set to ${target.toUpperCase()}`);
} else {
  console.log(`[prepare-prisma] Prisma schema already ${target.toUpperCase()}`);
}
