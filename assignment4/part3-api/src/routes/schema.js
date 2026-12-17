// Assignment 4 - Part 3
// #5  Endpoints that change the database structure itself (DDL statements).
//     Each one checks the current shape of the table first, so calling it twice
//     answers with a clear message instead of a raw MySQL error.
const express = require('express');
const { getPool } = require('../config/db');
const { asyncHandler, httpError } = require('../utils/http');

const router = express.Router();

async function columnsOf(table) {
  const [rows] = await getPool().query(`SHOW COLUMNS FROM \`${table}\``);
  return rows.map((row) => ({ Field: row.Field, Type: row.Type, Null: row.Null, Key: row.Key }));
}

// #5.1  Add a Category column to Products - POST /api/schema/products/category
router.post('/products/category', asyncHandler(async (req, res) => {
  const [existing] = await getPool().query("SHOW COLUMNS FROM Products LIKE 'Category'");
  if (existing.length > 0) throw httpError(409, 'Products already has a Category column.');

  await getPool().query('ALTER TABLE Products ADD COLUMN Category VARCHAR(100) NULL AFTER ProductName');
  res.status(201).json({
    message: 'Category column added to Products.',
    sql: 'ALTER TABLE Products ADD COLUMN Category VARCHAR(100) NULL AFTER ProductName;',
    columns: await columnsOf('Products'),
  });
}));

// #5.2  Remove the Category column - DELETE /api/schema/products/category
router.delete('/products/category', asyncHandler(async (req, res) => {
  const [existing] = await getPool().query("SHOW COLUMNS FROM Products LIKE 'Category'");
  if (existing.length === 0) throw httpError(409, 'Products has no Category column, so there is nothing to remove.');

  await getPool().query('ALTER TABLE Products DROP COLUMN Category');
  res.json({
    message: 'Category column removed from Products.',
    sql: 'ALTER TABLE Products DROP COLUMN Category;',
    columns: await columnsOf('Products'),
  });
}));

// #5.3  Change ContactNumber to VARCHAR(15) - PUT /api/schema/suppliers/contact-number
router.put('/suppliers/contact-number', asyncHandler(async (req, res) => {
  await getPool().query('ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15) NULL');
  res.json({
    message: 'Suppliers.ContactNumber is now VARCHAR(15).',
    sql: 'ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15) NULL;',
    columns: await columnsOf('Suppliers'),
  });
}));

// #5.4  Add a NOT NULL constraint to ProductName - PUT /api/schema/products/product-name-not-null
router.put('/products/product-name-not-null', asyncHandler(async (req, res) => {
  const [nullNames] = await getPool().query('SELECT COUNT(*) AS total FROM Products WHERE ProductName IS NULL');
  if (nullNames[0].total > 0) {
    throw httpError(409, `Cannot add NOT NULL: ${nullNames[0].total} product(s) still have an empty ProductName.`);
  }

  await getPool().query('ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL');
  res.json({
    message: 'Products.ProductName is now NOT NULL.',
    sql: 'ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(255) NOT NULL;',
    columns: await columnsOf('Products'),
  });
}));

module.exports = router;
