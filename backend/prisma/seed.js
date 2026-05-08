const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // --- Create admin user ---
  const adminHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      name: 'Admin User',
      phone: '9999999999',
      passwordHash: adminHash,
      role: 'admin',
      bloodGroup: 'O+',
    },
  });
  console.log(`  ✔ Admin user created: ${admin.name} (ID: ${admin.id})`);

  // --- Create test user ---
  const userHash = await bcrypt.hash('user123', 10);
  const testUser = await prisma.user.upsert({
    where: { phone: '8888888888' },
    update: {},
    create: {
      name: 'Ravi Kumar',
      phone: '8888888888',
      passwordHash: userHash,
      role: 'user',
      bloodGroup: 'B+',
      allergies: 'Penicillin',
      insuranceInfo: 'Star Health - Policy #SH123456',
      contacts: {
        create: [
          { name: 'Priya Kumar', phone: '7777777777', relation: 'Spouse' },
          { name: 'Amit Kumar', phone: '6666666666', relation: 'Brother' },
        ],
      },
    },
  });
  console.log(`  ✔ Test user created: ${testUser.name} (ID: ${testUser.id})`);

  // --- Seed services (Hyderabad area) ---
  const services = [
    // Hospitals
    {
      name: 'Apollo Hospital - Jubilee Hills',
      type: 'hospital',
      phone: '04023607777',
      address: 'Jubilee Hills, Hyderabad, Telangana 500033',
      lat: 17.4325,
      lng: 78.4073,
    },
    {
      name: 'NIMS Hospital',
      type: 'hospital',
      phone: '04023906400',
      address: 'Punjagutta, Hyderabad, Telangana 500082',
      lat: 17.4239,
      lng: 78.4482,
    },
    {
      name: 'Yashoda Hospital - Somajiguda',
      type: 'hospital',
      phone: '04067777777',
      address: 'Raj Bhavan Rd, Somajiguda, Hyderabad 500082',
      lat: 17.4285,
      lng: 78.4535,
    },
    {
      name: 'Care Hospital - Banjara Hills',
      type: 'hospital',
      phone: '04030418888',
      address: 'Road No. 1, Banjara Hills, Hyderabad 500034',
      lat: 17.4156,
      lng: 78.4347,
    },
    {
      name: 'Gandhi Hospital',
      type: 'hospital',
      phone: '04027505566',
      address: 'Musheerabad, Hyderabad, Telangana 500003',
      lat: 17.3998,
      lng: 78.4770,
    },
    // Ambulances
    {
      name: 'GVK EMRI 108 Ambulance - Unit A',
      type: 'ambulance',
      phone: '108',
      address: 'Hyderabad Central Hub',
      lat: 17.4400,
      lng: 78.4983,
    },
    {
      name: 'GVK EMRI 108 Ambulance - Unit B',
      type: 'ambulance',
      phone: '108',
      address: 'Secunderabad Hub',
      lat: 17.4399,
      lng: 78.4983,
    },
    {
      name: 'Apollo Ambulance Service',
      type: 'ambulance',
      phone: '18001021066',
      address: 'Jubilee Hills Depot',
      lat: 17.4350,
      lng: 78.4100,
    },
    {
      name: 'Red Cross Ambulance',
      type: 'ambulance',
      phone: '04024737982',
      address: 'Red Cross Bhavan, Nampally',
      lat: 17.3850,
      lng: 78.4730,
    },
    // Police Stations
    {
      name: 'Banjara Hills Police Station',
      type: 'police',
      phone: '04027852750',
      address: 'Road No. 12, Banjara Hills, Hyderabad',
      lat: 17.4197,
      lng: 78.4411,
    },
    {
      name: 'Jubilee Hills Police Station',
      type: 'police',
      phone: '04023542455',
      address: 'Jubilee Hills, Hyderabad',
      lat: 17.4312,
      lng: 78.4134,
    },
    {
      name: 'SR Nagar Police Station',
      type: 'police',
      phone: '04023815406',
      address: 'SR Nagar, Hyderabad',
      lat: 17.4345,
      lng: 78.4500,
    },
    {
      name: 'Panjagutta Police Station',
      type: 'police',
      phone: '04027851243',
      address: 'Panjagutta, Hyderabad',
      lat: 17.4289,
      lng: 78.4510,
    },
    // Rescue Units
    {
      name: 'NDRF Unit - Hyderabad',
      type: 'rescue',
      phone: '01126107953',
      address: 'Bowenpally, Secunderabad',
      lat: 17.4685,
      lng: 78.4910,
    },
    {
      name: 'Fire & Rescue Station - Abids',
      type: 'rescue',
      phone: '04024756300',
      address: 'Abids, Hyderabad',
      lat: 17.3930,
      lng: 78.4750,
    },
    {
      name: 'Highway Rescue Unit - ORR',
      type: 'rescue',
      phone: '04024520222',
      address: 'Outer Ring Road, Hyderabad',
      lat: 17.4850,
      lng: 78.3880,
    },
  ];

  for (const svc of services) {
    const created = await prisma.service.create({
      data: {
        name: svc.name,
        type: svc.type,
        phone: svc.phone,
        address: svc.address,
        lat: svc.lat,
        lng: svc.lng,
        isAvailable: true,
      },
    });

    // Add the POINT column via raw query for spatial indexing
    await prisma.$executeRawUnsafe(
      `UPDATE services SET location = ST_SRID(POINT(?, ?), 4326) WHERE id = ?`,
      svc.lng,
      svc.lat,
      created.id
    );
  }

  // Add spatial index and location column if not exists (first-time setup)
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE services ADD COLUMN IF NOT EXISTS location POINT NOT NULL SRID 4326 AFTER lng`
    );
    await prisma.$executeRawUnsafe(
      `CREATE SPATIAL INDEX IF NOT EXISTS idx_services_location ON services(location)`
    );
  } catch (e) {
    // Column/index may already exist
    console.log('  ℹ Spatial column/index already exists or was created with migration');
  }

  console.log(`  ✔ ${services.length} services seeded with spatial data`);

  // --- Seed a sample incident for demo ---
  const incident = await prisma.incident.create({
    data: {
      userId: testUser.id,
      lat: 17.4250,
      lng: 78.4400,
      status: 'resolved',
      resolvedAt: new Date(),
      responders: {
        create: [
          {
            serviceId: 1,
            status: 'arrived',
            dispatchedAt: new Date(Date.now() - 30 * 60 * 1000),
            arrivedAt: new Date(Date.now() - 15 * 60 * 1000),
          },
          {
            serviceId: 6,
            status: 'arrived',
            dispatchedAt: new Date(Date.now() - 30 * 60 * 1000),
            arrivedAt: new Date(Date.now() - 20 * 60 * 1000),
          },
        ],
      },
    },
  });
  console.log(`  ✔ Sample incident seeded (ID: ${incident.id})`);

  console.log('\n✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
