// Assignment 4 - Part 3
// Same job as POST /api/seed, but from the terminal: npm run seed
require('dotenv').config();

const { initDatabase } = require('../src/config/db');
const { seedStoreData } = require('../src/services/seedData');

(async () => {
  await initDatabase();
  const result = await seedStoreData();

  console.log(`Supplier: ${result.supplier.SupplierName} (SupplierID ${result.supplier.SupplierID})`);
  console.log('Created:');
  result.created.forEach((item) => console.log(`  - ${item}`));
  console.log('Skipped:');
  result.skipped.forEach((item) => console.log(`  - ${item}`));
  process.exit(0);
})().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
