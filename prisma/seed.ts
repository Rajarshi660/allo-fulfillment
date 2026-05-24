import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Clean out existing data to prevent unique constraint failures
  console.log('🧼 Cleaning up old database records...');
  await prisma.holdItem.deleteMany();
  await prisma.hold.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();

  // 2. Create sample warehouses
  console.log('🏢 Creating sample warehouses...');
  const w1 = await prisma.warehouse.create({
    data: { name: 'Kolkata Fulfillment Center', location: 'West Bengal, IN' },
  });
  const w2 = await prisma.warehouse.create({
    data: { name: 'Mumbai Express Hub', location: 'Maharashtra, IN' },
  });

  // 3. Create sample products
  console.log('📦 Creating sample products...');
  const p1 = await prisma.product.create({
    data: { sku: 'SKU-MACBOOK-001', name: 'MacBook Pro M3', price: 169900.00 },
  });
  const p2 = await prisma.product.create({
    data: { sku: 'SKU-IPHONE-002', name: 'iPhone 15 Pro', price: 129900.00 },
  });

  // 4. Seed allocations into warehouses (Using 'quantity' to match schema.prisma)
  console.log('📊 Allocating inventory levels...');
  await prisma.inventory.createMany({
    data: [
      { productId: p1.id, warehouseId: w1.id, quantity: 10 },
      { productId: p1.id, warehouseId: w2.id, quantity: 2 },
      { productId: p2.id, warehouseId: w1.id, quantity: 25 },
      { productId: p2.id, warehouseId: w2.id, quantity: 1 },
    ],
  });

  console.log('✅ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });