const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  // 1. Create Admin
  await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      phone: '9999999999',
      name: 'System Admin',
      password,
      role: 'admin',
    },
  });

  // 2. Create Hospital Service & Staff
  const hospital = await prisma.service.create({
    data: {
      name: 'City General Hospital',
      type: 'hospital',
      phone: '040-123456',
      lat: 17.3850,
      lng: 78.4867,
    },
  });

  await prisma.user.create({
    data: {
      phone: '8888888888',
      name: 'Dr. Sarah (Hospital)',
      password,
      role: 'hospital',
      serviceId: hospital.id,
    },
  });

  // 3. Create Police Service & Staff
  const police = await prisma.service.create({
    data: {
      name: 'Central Police Station',
      type: 'police',
      phone: '040-999999',
      lat: 17.4000,
      lng: 78.5000,
    },
  });

  await prisma.user.create({
    data: {
      phone: '7777777777',
      name: 'Inspector Vijay (Police)',
      password,
      role: 'police',
      serviceId: police.id,
    },
  });

  // 4. Create Ambulance Unit & Driver
  const ambulance = await prisma.service.create({
    data: {
      name: 'Unit-01 Ambulance',
      type: 'ambulance',
      phone: '040-000000',
      lat: 17.3700,
      lng: 78.4500,
    },
  });

  await prisma.user.create({
    data: {
      phone: '6666666666',
      name: 'Driver Rahul (Paramedic)',
      password,
      role: 'ambulance',
      serviceId: ambulance.id,
    },
  });

  console.log('✅ RoadSOS Ecosystem Seeded Successfully!');
  console.log('Admin: 9999999999 | pwd: password123');
  console.log('Hospital: 8888888888 | pwd: password123');
  console.log('Police: 7777777777 | pwd: password123');
  console.log('Ambulance: 6666666666 | pwd: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
