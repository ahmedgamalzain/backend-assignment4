// Assignment 4 - Part 3
// #6  The starting data the assignment asks for, in one place so that both the
//     API endpoint (POST /api/seed) and "npm run seed" can use it.
//     Running it twice does not create duplicates.
const { getPool } = require('../config/db');

const SEED = {
  supplier: { SupplierName: 'FreshFoods', ContactNumber: '01001234567' },
  products: [
    { ProductName: 'Milk', Price: 15.0, StockQuantity: 50 },
    { ProductName: 'Bread', Price: 10.0, StockQuantity: 30 },
    { ProductName: 'Eggs', Price: 20.0, StockQuantity: 40 },
  ],
  sale: { productName: 'Milk', QuantitySold: 2, SaleDate: '2025-05-20' },
};

async function seedStoreData() {
  const pool = getPool();
  const created = [];
  const skipped = [];

  // #6.a  The supplier FreshFoods with contact number 01001234567.
  let [suppliers] = await pool.query('SELECT * FROM Suppliers WHERE SupplierName = ?', [SEED.supplier.SupplierName]);
  let supplier = suppliers[0];

  if (!supplier) {
    const [result] = await pool.query('INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)', [
      SEED.supplier.SupplierName,
      SEED.supplier.ContactNumber,
    ]);
    [suppliers] = await pool.query('SELECT * FROM Suppliers WHERE SupplierID = ?', [result.insertId]);
    supplier = suppliers[0];
    created.push(`supplier ${supplier.SupplierName} (SupplierID ${supplier.SupplierID})`);
  } else {
    skipped.push(`supplier ${supplier.SupplierName} already existed (SupplierID ${supplier.SupplierID})`);
  }

  // #6.b  Milk, Bread and Eggs, all provided by FreshFoods.
  for (const product of SEED.products) {
    const [existing] = await pool.query('SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ?', [
      product.ProductName,
      supplier.SupplierID,
    ]);

    if (existing.length > 0) {
      skipped.push(`product ${product.ProductName} already existed (ProductID ${existing[0].ProductID})`);
      continue;
    }

    const [result] = await pool.query(
      'INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)',
      [product.ProductName, product.Price, product.StockQuantity, supplier.SupplierID]
    );
    created.push(`product ${product.ProductName} (ProductID ${result.insertId})`);
  }

  // #6.c  The sale of 2 units of Milk on 2025-05-20.
  const [milkRows] = await pool.query(
    'SELECT ProductID FROM Products WHERE ProductName = ? ORDER BY ProductID LIMIT 1',
    [SEED.sale.productName]
  );
  if (milkRows.length === 0) {
    throw new Error('Cannot record the sale: the product Milk does not exist.');
  }
  const milkId = milkRows[0].ProductID;

  const [existingSales] = await pool.query('SELECT SaleID FROM Sales WHERE ProductID = ? AND QuantitySold = ? AND SaleDate = ?', [
    milkId,
    SEED.sale.QuantitySold,
    SEED.sale.SaleDate,
  ]);

  if (existingSales.length > 0) {
    skipped.push(`sale of ${SEED.sale.QuantitySold} x Milk on ${SEED.sale.SaleDate} already existed (SaleID ${existingSales[0].SaleID})`);
  } else {
    const [result] = await pool.query('INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)', [
      milkId,
      SEED.sale.QuantitySold,
      SEED.sale.SaleDate,
    ]);
    created.push(`sale of ${SEED.sale.QuantitySold} x Milk on ${SEED.sale.SaleDate} (SaleID ${result.insertId})`);
  }

  return { supplier, created, skipped };
}

module.exports = { seedStoreData, SEED };
