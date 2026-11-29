/**
 * Vercel build orchestrator.
 *
 * Steps:
 *   1. Select the Prisma schema (SQLite vs PostgreSQL) from DATABASE_URL
 *   2. Generate Prisma Client
 *   3. Push the schema to the database   (optional - build continues on failure)
 *   4. Seed the database if empty         (optional - build continues on failure)
 *   5. Build Next.js                      (required)
 *
 * Database steps are optional so that a missing/placeholder DATABASE_URL does
 * not block the deployment. The public site still renders (with graceful
 * fallbacks); add a real DATABASE_URL to enable the catalogue + admin.
 */
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const prismaCli = path.join(root, 'node_modules', 'prisma', 'build', 'index.js');
const nextCli = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');

function run(label, script, args, optional) {
  console.log(`\n[vercel-build] ${label}`);
  try {
    execFileSync(process.execPath, [script, ...args], {
      stdio: 'inherit',
      cwd: root,
      env: process.env,
    });
  } catch (error) {
    if (optional) {
      console.warn(`[vercel-build] WARNING: "${label}" failed (continuing). ` +
        `Add a valid DATABASE_URL in Vercel to enable database features.`);
    } else {
      console.error(`[vercel-build] "${label}" failed. Aborting build.`);
      process.exit(error.status || 1);
    }
  }
}

run('Selecting Prisma schema', path.join(root, 'scripts', 'prepare-prisma.js'), [], false);
run('Generating Prisma Client', prismaCli, ['generate'], false);
run('Pushing schema to database', prismaCli, ['db', 'push', '--skip-generate'], true);
run('Seeding database if empty', path.join(root, 'scripts', 'seed-if-empty.js'), [], true);
run('Building Next.js', nextCli, ['build'], false);
