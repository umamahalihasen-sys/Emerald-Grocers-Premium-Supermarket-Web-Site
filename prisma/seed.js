const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Create Default Admin
  const adminEmail = 'admin@emeraldgrocers.lk';
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('Admin@123456', 10);
    await prisma.admin.create({
      data: {
        name: 'Supermarket Manager',
        email: adminEmail,
        passwordHash,
      },
    });
    console.log('✅ Admin user created: admin@emeraldgrocers.lk / Admin@123456');
  } else {
    console.log('ℹ️ Admin user already exists');
  }

  // 2. Default Site Settings
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      supermarketName: 'Emerald Grocers',
      tagline: 'Premium Quality Everyday',
      logoUrl: '',
      phone: '+94 11 234 5678',
      whatsapp: '+94 77 123 4567',
      email: 'info@emeraldgrocers.lk',
      address: '142 Galle Road, Colombo 03, Sri Lanka',
      openingHours: 'Mon - Sun: 7:30 AM - 10:00 PM',
      mapUrl: 'https://maps.google.com/?q=6.9034,79.8530',
      facebookUrl: 'https://facebook.com/emeraldgrocers',
      instagramUrl: 'https://instagram.com/emeraldgrocers',
      heroTitle: 'Fresh, Premium & Handpicked for Your Family',
      heroDescription: 'Discover the finest farm-fresh produce, artisanal bakery delights, pantry staples, and imported gourmet goods at Colombo\'s premier neighbourhood supermarket.',
      heroImageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1600',
      aboutContent: 'Emerald Grocers was established with a singular vision: to bring freshness, superior quality, and unparalleled convenience to modern families. We partner with local organic farmers across the hill country and trusted global suppliers to ensure our aisles are filled with only the freshest produce, certified dairy, and everyday essentials. Our friendly in-store staff are committed to making every shopping trip pleasant and memorable.',
      noticeText: 'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.',
    },
  });
  console.log('✅ Site settings configured');

  // 3. Categories
  const categoriesData = [
    {
      name: 'Fruits & Vegetables',
      slug: 'fruits-and-vegetables',
      description: 'Handpicked farm-fresh organic produce and crisp seasonal fruits.',
      imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Dairy Products',
      slug: 'dairy-products',
      description: 'Pure farm fresh milk, artisan cheeses, yogurts, and butter.',
      imageUrl: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Bakery Products',
      slug: 'bakery-products',
      description: 'Freshly baked sourdough, baguettes, pastries, and artisanal breads.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Groceries',
      slug: 'groceries',
      description: 'Pantry staples, premium basmati rice, aromatic spices, and oils.',
      imageUrl: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Beverages',
      slug: 'beverages',
      description: 'Finest Ceylon pure tea, gourmet roasted coffee, juices, and sparkling water.',
      imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Snacks',
      slug: 'snacks',
      description: 'Roasted cashews, artisanal chocolates, healthy granola, and Ceylon savoury treats.',
      imageUrl: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Household Items',
      slug: 'household-items',
      description: 'Eco-friendly cleaning supplies, laundry care, and kitchen essentials.',
      imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&q=80&w=800',
    },
    {
      name: 'Personal Care',
      slug: 'personal-care',
      description: 'Ayurvedic wellness, gentle soaps, organic hair care, and oral hygiene.',
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800',
    },
  ];

  const categoryMap = {};
  for (const cat of categoriesData) {
    const createdCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        isActive: true,
      },
    });
    categoryMap[cat.slug] = createdCat.id;
  }
  console.log('✅ Categories seeded');

  // 4. Products Data
  const productsData = [
    // Fruits & Veg
    {
      name: 'Organic Hass Avocados (Pack of 3)',
      slug: 'organic-hass-avocados',
      categorySlug: 'fruits-and-vegetables',
      price: 1350.00,
      previousPrice: 1550.00,
      description: 'Rich, creamy Hass avocados grown organically in the central highlands. Perfect for salads and toast.',
      imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Crisp Royal Gala Apples (1kg)',
      slug: 'royal-gala-apples',
      categorySlug: 'fruits-and-vegetables',
      price: 1450.00,
      previousPrice: 1600.00,
      description: 'Sweet, crisp imported Royal Gala apples. Rich in antioxidants and vitamins.',
      imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Hydroponic Sweet Bell Peppers (500g)',
      slug: 'hydroponic-bell-peppers',
      categorySlug: 'fruits-and-vegetables',
      price: 850.00,
      previousPrice: null,
      description: 'Vibrant red, yellow, and green bell peppers grown in modern climate-controlled hydroponic greenhouses.',
      imageUrl: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },
    {
      name: 'Highland Fresh Broccoli (500g)',
      slug: 'highland-fresh-broccoli',
      categorySlug: 'fruits-and-vegetables',
      price: 920.00,
      previousPrice: null,
      description: 'Farm-fresh Nuwara Eliya broccoli with compact florets packed with essential nutrients.',
      imageUrl: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Currently Unavailable',
      isFeatured: false,
    },

    // Dairy
    {
      name: 'Artisan Aged White Cheddar (250g)',
      slug: 'artisan-aged-white-cheddar',
      categorySlug: 'dairy-products',
      price: 2450.00,
      previousPrice: 2800.00,
      description: 'Handcrafted mature white cheddar aged for 12 months with a sharp, savoury crumble.',
      imageUrl: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Farmhouse Fresh Full Cream Milk (1L)',
      slug: 'farmhouse-fresh-full-cream-milk',
      categorySlug: 'dairy-products',
      price: 520.00,
      previousPrice: null,
      description: '100% pure pasteurised whole cow milk directly from certified dairy farms.',
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },
    {
      name: 'Greek Style Honey Yogurt (400g)',
      slug: 'greek-style-honey-yogurt',
      categorySlug: 'dairy-products',
      price: 880.00,
      previousPrice: 950.00,
      description: 'Thick, creamy strained Greek yogurt infused with pure wild floral honey.',
      imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Bakery
    {
      name: 'Rustic Sourdough Boule (750g)',
      slug: 'rustic-sourdough-boule',
      categorySlug: 'bakery-products',
      price: 950.00,
      previousPrice: 1100.00,
      description: 'Traditional slow-fermented crusty sourdough with a tender, open crumb and gentle tang.',
      imageUrl: 'https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Butter Brioche Buns (Pack of 4)',
      slug: 'butter-brioche-buns',
      categorySlug: 'bakery-products',
      price: 680.00,
      previousPrice: null,
      description: 'Golden, pillowy French brioche burger buns baked fresh daily with pure dairy butter.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Groceries
    {
      name: 'Extra Virgin Cold Pressed Olive Oil (750ml)',
      slug: 'extra-virgin-olive-oil',
      categorySlug: 'groceries',
      price: 4600.00,
      previousPrice: 5200.00,
      description: 'Single-estate cold extracted Mediterranean olive oil with subtle notes of green apple and almond.',
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Aged Long Grain Basmati Rice (5kg)',
      slug: 'aged-basmati-rice-5kg',
      categorySlug: 'groceries',
      price: 3850.00,
      previousPrice: 4200.00,
      description: 'Aged for two years to ensure non-sticky, fragrant, extra-long fluffy grains for biryani and pilaf.',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },
    {
      name: 'Pure Ceylon Cinnamon Quills (100g)',
      slug: 'pure-ceylon-cinnamon-quills',
      categorySlug: 'groceries',
      price: 750.00,
      previousPrice: null,
      description: 'Alba grade true Ceylon cinnamon with delicate sweet aroma and thin delicate quills.',
      imageUrl: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Beverages
    {
      name: 'Single Origin Ceylon Black Tea (250g Leaf)',
      slug: 'single-origin-ceylon-black-tea',
      categorySlug: 'beverages',
      price: 1850.00,
      previousPrice: 2100.00,
      description: 'High-grown Nuwara Eliya BOPF leaf tea delivering a golden liquor and refined brisk flavour.',
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Artisan Espresso Roast Arabica Beans (500g)',
      slug: 'artisan-espresso-arabica-beans',
      categorySlug: 'beverages',
      price: 3600.00,
      previousPrice: 3950.00,
      description: 'Medium-dark roast whole beans featuring notes of dark cocoa, roasted hazelnut, and caramel.',
      imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Snacks
    {
      name: 'Roasted Jumbo Ceylon Cashews (200g)',
      slug: 'roasted-jumbo-ceylon-cashews',
      categorySlug: 'snacks',
      price: 1950.00,
      previousPrice: 2200.00,
      description: 'Hand-sorted premium whole cashews lightly toasted with pink Himalayan rock salt.',
      imageUrl: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: true,
    },
    {
      name: 'Belgian 72% Dark Chocolate Bar (100g)',
      slug: 'belgian-72-percent-dark-chocolate',
      categorySlug: 'snacks',
      price: 1250.00,
      previousPrice: null,
      description: 'Rich bittersweet Belgian chocolate made from sustainably sourced cocoa beans.',
      imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Household
    {
      name: 'Botanical Multi-Surface Cleaner (750ml)',
      slug: 'botanical-multi-surface-cleaner',
      categorySlug: 'household-items',
      price: 950.00,
      previousPrice: 1100.00,
      description: 'Plant-derived non-toxic cleaning spray scented with eucalyptus and tea tree essential oils.',
      imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },

    // Personal Care
    {
      name: 'Virgin Coconut Hydrating Body Wash (400ml)',
      slug: 'virgin-coconut-body-wash',
      categorySlug: 'personal-care',
      price: 1650.00,
      previousPrice: 1850.00,
      description: 'Nourishing botanical body wash enriched with cold-pressed virgin coconut oil and aloe vera.',
      imageUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&q=80&w=800',
      availabilityStatus: 'Available',
      isFeatured: false,
    },
  ];

  const createdProducts = [];
  for (const item of productsData) {
    const categoryId = categoryMap[item.categorySlug];
    if (!categoryId) continue;

    const prod = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        price: item.price,
        previousPrice: item.previousPrice,
        description: item.description,
        imageUrl: item.imageUrl,
        categoryId: categoryId,
        availabilityStatus: item.availabilityStatus,
        isFeatured: item.isFeatured,
        isActive: true,
      },
      create: {
        name: item.name,
        slug: item.slug,
        price: item.price,
        previousPrice: item.previousPrice,
        description: item.description,
        imageUrl: item.imageUrl,
        categoryId: categoryId,
        availabilityStatus: item.availabilityStatus,
        isFeatured: item.isFeatured,
        isActive: true,
      },
    });
    createdProducts.push(prod);
  }
  console.log(`✅ ${createdProducts.length} Products seeded`);

  // 5. Special Promotional Offers
  // Clear old offers to seed fresh
  await prisma.offer.deleteMany({});
  const now = new Date();
  const nextMonth = new Date();
  nextMonth.setDate(now.getDate() + 30);

  const offerProducts = createdProducts.filter(p => p.previousPrice && Number(p.previousPrice) > Number(p.price));
  for (const p of offerProducts) {
    await prisma.offer.create({
      data: {
        productId: p.id,
        originalPrice: p.previousPrice,
        discountedPrice: p.price,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
    });
  }
  console.log(`✅ ${offerProducts.length} Special Offers created`);

  // 6. Gallery Images
  await prisma.galleryImage.deleteMany({});
  const galleryData = [
    {
      title: 'Our Clean, Organised Fresh Produce Aisle',
      description: 'Chilled display cases maintained at optimal humidity for peak vegetable and fruit freshness.',
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 1,
    },
    {
      title: 'Artisan Bakery Display Counter',
      description: 'Fresh baguettes, sourdoughs, and butter pastries baked every morning at 6:00 AM.',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 2,
    },
    {
      title: 'Dairy & International Cheeses',
      description: 'Extensive walk-in dairy coolers with local and imported artisanal cheeses and butters.',
      imageUrl: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 3,
    },
    {
      title: 'Warm & Friendly In-Store Shopping Experience',
      description: 'Wide, well-lit aisles and courteous staff ready to assist with your grocery shopping.',
      imageUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 4,
    },
    {
      title: 'Gourmet Ceylon Teas & Spices',
      description: 'Curated collection of the finest single-estate Ceylon teas and organic spices.',
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 5,
    },
    {
      title: 'Fast & Pleasant Checkout Service',
      description: 'Multiple cashier counters ensuring a speedy and stress-free conclusion to your visit.',
      imageUrl: 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?auto=format&fit=crop&q=80&w=1200',
      displayOrder: 6,
    },
  ];

  for (const img of galleryData) {
    await prisma.galleryImage.create({
      data: {
        title: img.title,
        description: img.description,
        imageUrl: img.imageUrl,
        displayOrder: img.displayOrder,
        isActive: true,
      },
    });
  }
  console.log(`✅ ${galleryData.length} Gallery photos seeded`);

  // 7. Sample Contact Messages
  await prisma.contactMessage.deleteMany({});
  await prisma.contactMessage.createMany({
    data: [
      {
        name: 'Kamal Perera',
        email: 'kamal.p@gmail.com',
        phone: '+94 77 987 6543',
        subject: 'Organic Produce Availability',
        message: 'Hello, do you restock organic avocados and Nuwara Eliya strawberries on weekends? Looking forward to visiting tomorrow.',
        isRead: false,
      },
      {
        name: 'Anoma Silva',
        email: 'anoma.silva@yahoo.com',
        phone: '+94 71 234 8901',
        subject: 'Gluten-Free Bakery Options',
        message: 'Could you please let me know if your bakery section carries freshly baked gluten-free bread loaves?',
        isRead: true,
      },
    ],
  });
  console.log('✅ Sample contact messages created');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
