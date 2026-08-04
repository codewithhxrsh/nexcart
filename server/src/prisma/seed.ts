import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean old records
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create Categories
  const audio = await prisma.category.create({
    data: {
      name: 'Audio & Sound',
      slug: 'audio',
      description: 'Wireless headphones, earbuds, and spatial audio speakers',
    },
  });

  const wearables = await prisma.category.create({
    data: {
      name: 'Wearables & Fitness',
      slug: 'wearables',
      description: 'Smartwatches, health trackers, and biometrics',
    },
  });

  const computing = await prisma.category.create({
    data: {
      name: 'Computing & Gaming',
      slug: 'computing',
      description: 'AI laptops, mechanical keyboards, and OLED monitors',
    },
  });

  // Seed Products
  await prisma.product.createMany({
    data: [
      {
        title: 'AuraSound Pro ANC Wireless Headphones',
        slug: 'aurasound-pro-anc-headphones',
        description: 'Immerse yourself in studio-grade acoustics powered by custom 45mm beryllium drivers and hybrid active noise cancellation.',
        aiSummary: 'Top-tier active noise cancellation with 40h battery life and ultra-comfortable memory foam ear cushions.',
        aiPros: JSON.stringify(['Exceptional noise cancellation', '40-hour battery life', 'Ultra-fast USB-C charging']),
        aiCons: JSON.stringify(['Slightly bulky carrying case', 'Touch controls take practice']),
        price: 299.99,
        discountPrice: 249.99,
        stock: 45,
        brand: 'AuraSound',
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
        ]),
        rating: 4.8,
        reviewCount: 128,
        isFeatured: true,
        categoryId: audio.id,
        specifications: JSON.stringify({ 'Battery Life': '40 Hours', Connectivity: 'Bluetooth 5.3' }),
      },
      {
        title: 'PulseFit Ultra Smartwatch & Health Hub',
        slug: 'pulsefit-ultra-smartwatch',
        description: 'Track real-time heart rate variability, sleep stages, VO2 max, and blood oxygen with aerospace-grade titanium casing.',
        aiSummary: 'Ideal for fitness enthusiasts wanting medical-grade tracking accuracy and 7-day continuous battery life.',
        aiPros: JSON.stringify(['Titanium build quality', '7-day battery life', 'Bright 2000-nit AMOLED display']),
        aiCons: JSON.stringify(['Proprietary charger cable', 'Requires smartphone app for sync']),
        price: 199.99,
        discountPrice: 179.99,
        stock: 28,
        brand: 'PulseFit',
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
        ]),
        rating: 4.7,
        reviewCount: 94,
        isFeatured: true,
        categoryId: wearables.id,
        specifications: JSON.stringify({ Display: '1.4" AMOLED', WaterResistance: '5 ATM' }),
      },
      {
        title: 'CyberDeck X RGB Mechanical Keyboard',
        slug: 'cyberdeck-x-rgb-keyboard',
        description: 'Custom hot-swappable mechanical keyboard with lubricated linear switches, gasket mount structure, and per-key RGB backlighting.',
        aiSummary: 'Enthusiast-level typing experience out of the box with thocky acoustics and wireless triple-mode connectivity.',
        aiPros: JSON.stringify(['Pre-lubed linear switches', 'Triple mode connectivity', 'Solid CNC Aluminum plate']),
        aiCons: JSON.stringify(['Heavy to carry around']),
        price: 149.99,
        stock: 60,
        brand: 'CyberTech',
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800&auto=format&fit=crop',
        ]),
        rating: 4.9,
        reviewCount: 210,
        isFeatured: true,
        categoryId: computing.id,
        specifications: JSON.stringify({ SwitchType: 'Linear Mechanical', Keycaps: 'PBT Double-shot' }),
      },
    ],
  });

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
