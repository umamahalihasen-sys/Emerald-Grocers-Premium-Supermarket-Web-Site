/**
 * Reset the database and load the demo/mock dataset.
 *
 * Usage:  npm run db:mock
 *
 * The data lives in `data/mock-data.json` and is shared with the runtime
 * fallback in `src/lib/mock-data.ts`, so the local database and the deployed
 * demo stay in sync.
 *
 * WARNING: this deletes the existing catalogue, gallery, and contact messages
 * before inserting the mock rows. Admin accounts and site settings are kept.
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { loadEnvConfig } = require('@next/env');

// Load .env before selecting the Prisma schema / creating the client
loadEnvConfig(process.cwd());
require('./prepare-prisma');

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const DAY = 24 * 60 * 60 * 1000;
const now = new Date();

const dataPath = path.join(process.cwd(), 'data', 'mock-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

async function main() {
  console.log('🌱 Loading mock data...');

  // 1. Default admin (kept if it already exists)
  const adminEmail = 'admin@emeraldgrocers.lk';
  const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    await prisma.admin.create({
      data: {
        name: 'Supermarket Manager',
        email: adminEmail,
        passwordHash: await bcrypt.hash('Admin@123456', 10),
      },
    });
    console.log('✅ Admin created: admin@emeraldgrocers.lk / Admin@123456');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  // 2. Site settings
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: { ...data.settings },
    create: { id: 'default', ...data.settings },
  });
  console.log('✅ Site settings updated');

  // 3. Reset catalogue data (order matters because of foreign keys)
  await prisma.offer.deleteMany({});
  await prisma.galleryImage.deleteMany({});
  await prisma.contactMessage.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  console.log('🧹 Previous catalogue cleared');

  // 4. Categories
  const categoryIds = {};
  for (const category of data.categories) {
    const created = await prisma.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: category.imageUrl,
        isActive: true,
      },
    });
    categoryIds[category.slug] = created.id;
  }
  console.log(`✅ ${data.categories.length} categories loaded`);

  // 5. Products (newest first, matching the mock ordering)
  const products = [];
  for (let index = 0; index < data.products.length; index += 1) {
    const product = data.products[index];
    const categoryId = categoryIds[product.categorySlug];

    if (!categoryId) {
      console.warn(`⚠️  Skipping "${product.name}" - unknown category ${product.categorySlug}`);
      continue;
    }

    const created = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        previousPrice: product.previousPrice,
        imageUrl: product.imageUrl,
        categoryId,
        availabilityStatus: product.availabilityStatus,
        isFeatured: product.isFeatured,
        isActive: true,
        createdAt: new Date(now.getTime() - index * DAY),
      },
    });

    products.push(created);
  }
  console.log(`✅ ${products.length} products loaded`);

  // 6. Offers derived from products that have a higher previous price
  const offerProducts = products.filter(
    (product) => product.previousPrice && Number(product.previousPrice) > Number(product.price)
  );

  for (const product of offerProducts) {
    await prisma.offer.create({
      data: {
        productId: product.id,
        originalPrice: product.previousPrice,
        discountedPrice: product.price,
        startDate: new Date(now.getTime() - 7 * DAY),
        endDate: new Date(now.getTime() + 21 * DAY),
        isActive: true,
      },
    });
  }
  console.log(`✅ ${offerProducts.length} active offers loaded`);

  // 7. Gallery
  for (const image of data.gallery) {
    await prisma.galleryImage.create({
      data: {
        title: image.title,
        description: image.description,
        imageUrl: image.imageUrl,
        displayOrder: image.displayOrder,
        isActive: true,
      },
    });
  }
  console.log(`✅ ${data.gallery.length} gallery images loaded`);

  // 8. Sample contact messages
  for (const message of data.messages) {
    await prisma.contactMessage.create({
      data: {
        name: message.name,
        email: message.email,
        phone: message.phone,
        subject: message.subject,
        message: message.message,
        isRead: message.isRead,
        createdAt: new Date(now.getTime() - message.daysAgo * DAY),
      },
    });
  }
  console.log(`✅ ${data.messages.length} contact messages loaded`);

  console.log('\n🎉 Mock database ready!');
  console.log('   Admin login: admin@emeraldgrocers.lk / Admin@123456');
}

main()
  .catch((error) => {
    console.error('\n❌ Failed to load mock data:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
