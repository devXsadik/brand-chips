// Seeds the 7 launch flavours and the first admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in .env).
// Safe to run again: existing flavours and users are left as they are.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { flavours } from '../data/flavours';

const prisma = new PrismaClient();
const SAMPLE_STOCK = [120, 80, 150, 15, 60, 8, 90]; // sample values: two are low so the dashboard alert shows

async function main() {
  for (const [i, f] of flavours.entries()) {
    await prisma.flavour.upsert({
      where: { slug: f.slug },
      update: {},
      create: {
        slug: f.slug,
        name: f.name,
        shortName: f.shortName,
        tagline: f.tagline,
        description: f.description,
        packetImage: f.packetImage,
        chipImage: f.chipImage,
        bgFrom: f.colors.bgFrom,
        bgTo: f.colors.bgTo,
        ring: f.colors.ring,
        accent: f.colors.accent,
        textColor: f.colors.text,
        seasoning: f.colors.seasoning,
        price: f.price,
        weight: f.weight,
        spiceLevel: f.spiceLevel,
        ingredients: f.ingredients,
        allergens: f.allergens ?? [],
        stock: SAMPLE_STOCK[i] ?? 100,
        active: true,
        bestseller: !!f.bestseller,
        sortOrder: i,
      },
    });
  }
  console.log(`Flavours: ${await prisma.flavour.count()}`);

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) {
    console.warn('Skipping .env admin user: set ADMIN_EMAIL and an ADMIN_PASSWORD of 10+ characters in .env');
  } else {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log(`Admin ${email} already exists (password unchanged).`);
    } else {
      await prisma.user.create({ data: { email, name: 'Admin', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`Created admin ${email}. Password: see ADMIN_PASSWORD in .env`);
    }
  }

  // Always refresh the fixed demo account used by the login-page "Demo login" button.
  const { DEMO_ADMIN } = await import('../lib/demo-admin');
  const demoHash = await bcrypt.hash(DEMO_ADMIN.password, 12);
  await prisma.user.upsert({
    where: { email: DEMO_ADMIN.email },
    update: { passwordHash: demoHash, role: 'ADMIN', name: 'Demo Admin' },
    create: { email: DEMO_ADMIN.email, name: 'Demo Admin', role: 'ADMIN', passwordHash: demoHash },
  });
  console.log(`Demo admin ready: ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
