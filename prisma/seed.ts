import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.metric.deleteMany();
  await prisma.revenue.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('Password123!', 12);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Alex Chen',
        email: 'admin@founderdash.com',
        password: hashedPassword,
        role: 'ADMIN',
        active: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Sarah Miller',
        email: 'manager@founderdash.com',
        password: hashedPassword,
        role: 'MANAGER',
        active: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'James Wilson',
        email: 'viewer@founderdash.com',
        password: hashedPassword,
        role: 'VIEWER',
        active: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Emily Rodriguez',
        email: 'emily@founderdash.com',
        password: hashedPassword,
        role: 'VIEWER',
        active: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Michael Park',
        email: 'michael@founderdash.com',
        password: hashedPassword,
        role: 'MANAGER',
        active: false,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Generate 24 months of revenue data (realistic SaaS growth curve)
  const revenueRecords = [];
  const sources = ['subscription', 'one-time', 'expansion'];
  const plans = ['starter', 'pro', 'enterprise'];
  const baseRevenue = 8000;

  for (let i = 23; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    date.setDate(1);

    // Simulate growth: ~8-15% monthly growth with some variance
    const monthIndex = 23 - i;
    const growthMultiplier = Math.pow(1.10, monthIndex) * (0.85 + Math.random() * 0.3);

    // Generate 15-40 revenue entries per month
    const entriesCount = Math.floor(15 + monthIndex * 1.2 + Math.random() * 10);

    for (let j = 0; j < entriesCount; j++) {
      const dayOffset = Math.floor(Math.random() * 28);
      const entryDate = new Date(date);
      entryDate.setDate(entryDate.getDate() + dayOffset);

      const source = sources[Math.floor(Math.random() * sources.length)];
      const plan = plans[Math.floor(Math.random() * plans.length)];

      let amount: number;
      if (source === 'subscription') {
        amount = plan === 'enterprise' ? 299 + Math.random() * 200
          : plan === 'pro' ? 79 + Math.random() * 50
          : 29 + Math.random() * 20;
      } else if (source === 'expansion') {
        amount = 50 + Math.random() * 150;
      } else {
        amount = 20 + Math.random() * 80;
      }

      amount *= growthMultiplier / Math.pow(1.10, monthIndex) * (1 + monthIndex * 0.04);

      revenueRecords.push({
        amount: Math.round(amount * 100) / 100,
        date: entryDate,
        source,
        plan,
      });
    }
  }

  await prisma.revenue.createMany({ data: revenueRecords });
  console.log(`✅ Created ${revenueRecords.length} revenue records`);

  // Generate 24 months of metrics
  const metricsData = [];
  let activeUsers = 120;
  let paidUsers = 45;
  let trialUsers = 75;

  for (let i = 23; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    date.setDate(1);
    date.setHours(0, 0, 0, 0);

    const monthIndex = 23 - i;

    // Simulate user growth
    const newUsers = Math.floor(30 + monthIndex * 4 + Math.random() * 20);
    const churnedUsers = Math.floor(activeUsers * (0.03 + Math.random() * 0.04));
    activeUsers = activeUsers + newUsers - churnedUsers;

    // Paid user growth
    const newPaid = Math.floor(newUsers * (0.15 + monthIndex * 0.008 + Math.random() * 0.1));
    const churnedPaid = Math.floor(paidUsers * (0.02 + Math.random() * 0.03));
    paidUsers = paidUsers + newPaid - churnedPaid;

    trialUsers = activeUsers - paidUsers;

    const churnRate = Math.round((churnedUsers / (activeUsers + churnedUsers)) * 10000) / 100;
    const conversionRate = Math.round((paidUsers / activeUsers) * 10000) / 100;

    // MRR based on paid users and avg revenue
    const avgRevenuePerUser = 65 + monthIndex * 2 + Math.random() * 15;
    const mrr = Math.round(paidUsers * avgRevenuePerUser);
    const arr = mrr * 12;

    metricsData.push({
      activeUsers,
      newUsers,
      churnedUsers,
      churnRate,
      conversionRate,
      mrr,
      arr,
      trialUsers,
      paidUsers,
      date,
    });
  }

  await prisma.metric.createMany({ data: metricsData });
  console.log(`✅ Created ${metricsData.length} metric records`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📧 Demo Credentials:');
  console.log('   Admin:   admin@founderdash.com / Password123!');
  console.log('   Manager: manager@founderdash.com / Password123!');
  console.log('   Viewer:  viewer@founderdash.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
