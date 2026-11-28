/**
 * Seeds the database only if it is empty.
 * Safe to run on every Vercel deploy: it will not wipe existing data.
 */
const path = require('path');
const { spawnSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const [adminCount, categoryCount] = await Promise.all([
    prisma.admin.count(),
    prisma.category.count(),
  ]);

  if (adminCount === 0 || categoryCount === 0) {
    console.log('[seed-if-empty] Empty database detected. Running seed...');
    const result = spawnSync(
      process.execPath,
      [path.join(__dirname, '..', 'prisma', 'seed.js')],
      { stdio: 'inherit', env: process.env }
    );
    if (result.status !== 0) {
      console.error('[seed-if-empty] Seed failed.');
      process.exit(result.status || 1);
    }
  } else {
    console.log('[seed-if-empty] Database already seeded. Skipping.');
  }
}

main()
  .catch((error) => {
    console.error('[seed-if-empty] Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
