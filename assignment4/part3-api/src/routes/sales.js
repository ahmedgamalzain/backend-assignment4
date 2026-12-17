// Assignment 4 - Part 3
// #4  Endpoints that manage Sales.
const express = require('express');
const { getPool } = require('../config/db');
const { asyncHandler, httpError, parseId } = require('../utils/http');

const router = express.Router();

const SELECT_SALES = `
  SELECT s.SaleID, s.ProductID, p.ProductName, s.QuantitySold, s.SaleDate
  FROM Sales s
  INNER JOIN Products p ON p.ProductID = s.ProductID
`;

// 'YYYY-MM-DD' and a real calendar date.
function readSaleDate(value) {
  if (value === undefined || value === null || value === '') {
    return new Date().toISOString().slice(0, 10); // today
  }
  const text = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw httpError(400, 'SaleDate must look like YYYY-MM-DD, for example 2025-05-20.');
  }
  const parsed = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
    throw httpError(400, `"${text}" is not a real date.`);
  }
  return text;
}

// #4.1  Record a sale - POST /api/sales
//       Body: {"ProductID": 1, "QuantitySold": 2, "SaleDate": "2025-05-20"}
router.post('/', asyncHandler(async (req, res) => {
  const input = req.body || {};
  const productId = Number(input.ProductID);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw httpError(400, 'ProductID must be a positive whole number.');
  }
  const quantity = Number(input.QuantitySold);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw httpError(400, 'QuantitySold must be a whole number greater than 0.');
  }
  const saleDate = readSaleDate(input.SaleDate);

  const [product] = await getPool().query('SELECT ProductID FROM Products WHERE ProductID = ?', [productId]);
  if (product.length === 0) throw httpError(404, 'No product with that ProductID, so the sale cannot be recorded.');

  const [result] = await getPool().query(
    'INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)',
    [productId, quantity, saleDate]
  );
  const [rows] = await getPool().query(`${SELECT_SALES} WHERE s.SaleID = ?`, [result.insertId]);
  res.status(201).json(rows[0]);
}));

// #4.2  Retrieve all sales - GET /api/sales
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await getPool().query(`${SELECT_SALES} ORDER BY s.SaleID`);
  res.json({ count: rows.length, sales: rows });
}));

// #4.3  Retrieve the sales of one product - GET /api/sales/product/:productId
router.get('/product/:productId', asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, 'ProductID');

  const [product] = await getPool().query('SELECT ProductName FROM Products WHERE ProductID = ?', [productId]);
  if (product.length === 0) throw httpError(404, 'No product with that ProductID.');

  const [rows] = await getPool().query(`${SELECT_SALES} WHERE s.ProductID = ? ORDER BY s.SaleID`, [productId]);
  res.json({ product: product[0].ProductName, count: rows.length, sales: rows });
}));

module.exports = router;
