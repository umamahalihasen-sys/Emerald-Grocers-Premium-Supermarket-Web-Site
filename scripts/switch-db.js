const fs = require('fs');
const path = require('path');

const target = process.argv[2] || 'sqlite';
const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const sqliteSchema = path.join(__dirname, '..', 'prisma', 'schema.sqlite.prisma');
const postgresSchema = path.join(__dirname, '..', 'prisma', 'schema.postgresql.prisma');
const envPath = path.join(__dirname, '..', '.env');

if (target === 'postgres') {
  fs.copyFileSync(postgresSchema, schemaPath);
  console.log('✅ Prisma schema set to PostgreSQL (schema.postgresql.prisma)');
  
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    if (!envContent.includes('postgresql://')) {
      envContent = envContent.replace(/DATABASE_URL=.*/, 'DATABASE_URL="postgresql://postgres:postgres@localhost:5432/supermarket_db?schema=public"');
      fs.writeFileSync(envPath, envContent);
    }
  }
} else {
  fs.copyFileSync(sqliteSchema, schemaPath);
  console.log('✅ Prisma schema set to SQLite (schema.sqlite.prisma)');
  
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(/DATABASE_URL=.*/, 'DATABASE_URL="file:./dev.db"');
    fs.writeFileSync(envPath, envContent);
  }
}
