// Assignment 4 - Part 3
// Entry point: connects to MySQL, creates the database and the tables, then
// starts Express and mounts every router.
require('dotenv').config();

const express = require('express');
const { initDatabase, DB_NAME } = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

const productsRouter = require('./src/routes/products');
const suppliersRouter = require('./src/routes/suppliers');
const salesRouter = require('./src/routes/sales');
const schemaRouter = require('./src/routes/schema');
const seedRouter = require('./src/routes/seed');
const reportsRouter = require('./src/routes/reports');
const adminRouter = require('./src/routes/admin');

const app = express();
app.use(express.json());

// A quick map of the API, handy while testing in the browser.
const ENDPOINTS = {
  '1. database and tables': 'created automatically on startup',
  '2. products CRUD': 'GET/POST /api/products, GET/PUT/DELETE /api/products/:id',
  '3. suppliers CRUD': 'GET/POST /api/suppliers, GET/PUT/DELETE /api/suppliers/:id',
  '4. sales': 'POST /api/sales, GET /api/sales, GET /api/sales/product/:productId',
  '5. schema changes': 'POST/DELETE /api/schema/products/category, PUT /api/schema/suppliers/contact-number, PUT /api/schema/products/product-name-not-null',
  '6. seed data': 'POST /api/seed',
  '7. bread price': 'PUT /api/products/name/Bread/price',
  '8. delete eggs': 'DELETE /api/products/name/Eggs',
  '9. total sold per product': 'GET /api/reports/total-sold-per-product',
  '10. highest stock': 'GET /api/reports/highest-stock',
  '11. suppliers starting with F': 'GET /api/reports/suppliers-starting-with-f',
  '12. never sold': 'GET /api/reports/never-sold',
  '13. sales with product names': 'GET /api/reports/sales-details',
  '14. create store_manager': 'POST /api/admin/store-manager',
  '15. revoke UPDATE': 'POST /api/admin/store-manager/revoke-update',
  '16. grant DELETE on Sales': 'POST /api/admin/store-manager/grant-delete-sales',
  'grants (check)': 'GET /api/admin/store-manager/grants',
};

app.get('/', (req, res) => {
  res.json({ name: 'Assignment 4 - small retail store API', database: DB_NAME, endpoints: ENDPOINTS });
});

app.use('/api/products', productsRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/sales', salesRouter);
app.use('/api/schema', schemaRouter);
app.use('/api/seed', seedRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/admin', adminRouter);

app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  await initDatabase();
  console.log(`Connected to MySQL. Database "${DB_NAME}" and its tables are ready.`);
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

// Only start listening when this file is run directly (not when it is required).
if (require.main === module) {
  start().catch((error) => {
    console.error('Could not start the API:', error.message);
    console.error('Is MySQL running? (XAMPP control panel > MySQL > Start)');
    console.error('Check DB_HOST, DB_PORT, DB_USER and DB_PASSWORD in your .env file.');
    process.exit(1);
  });
}

module.exports = app;
