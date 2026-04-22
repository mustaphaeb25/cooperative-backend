import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create or update admin user
  const adminPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'mustaphaoug8@gmail.com' },
    update: {},
    create: {
      email: 'mustaphaoug8@gmail.com',
      name: 'Mustapha',
      password: adminPassword,
      role: 'ADMIN',
      phoneNumber: '+212 6XX XXXXXX',
      isEmailVerified: true,
    },
  });

  // Create admin cart
  await prisma.cart.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id },
  });

  // ===== CATEGORIES: Food & Pantry + Beauty & Personal Care =====
  const categories = [
    // Food & Pantry
    { name: 'Oils & Vinegars', description: 'Cold-pressed argan & olive oils from Azilal' },
    { name: 'Honey & Sweeteners', description: 'Pure mountain honey from the Atlas' },
    { name: 'Spices & Herbs', description: 'Aromatic blend of local flavors' },
    { name: 'Dried Fruits & Nuts', description: 'Naturally sun-dried goodness' },
    // Beauty & Personal Care
    { name: 'Facial Oils & Serums', description: 'Nourishing skin treatments' },
    { name: 'Hair Care', description: 'Strengthen & shine naturally' },
    { name: 'Rose Water', description: 'Refreshing toner & mist' },
    { name: 'Essential Oils', description: 'Aromatic therapeutic oils' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    console.log(`  ✓ Category: ${cat.name}`);
  }

  // Fetch all categories to display
  const allCategories = await prisma.category.findMany();
  console.log(`\n📂 ${allCategories.length} categories in database:`);
  allCategories.forEach(cat => {
    console.log(`   - ${cat.name} (${cat.id})`);
  });

  console.log('\n✅ Seeding complete!');
  console.log(`
📧 Login credentials:
   Admin: mustaphaoug8@gmail.com / 123456
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
