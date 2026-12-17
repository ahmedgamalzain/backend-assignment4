// Assignment 4 - Part 3
// #9  to #13  Reporting endpoints. Each one is a single SQL query, kept visible
//              here so it can be checked against the assignment.
const express = require('express');
const { getPool } = require('../config/db');
const { asyncHandler } = require('../utils/http');

const router = express.Router();

// #9  Total quantity sold for each product (SQL aggregate: SUM + GROUP BY).
//     LEFT JOIN so a product that was never sold shows 0 instead of disappearing.
router.get('/total-sold-per-product', asyncHandler(async (req, res) => {
  const sql = `
    SELECT p.ProductID,
           p.ProductName,
           COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
    FROM Products p
    LEFT JOIN Sales s ON s.ProductID = p.ProductID
    GROUP BY p.ProductID, p.ProductName
    ORDER BY TotalQuantitySold DESC, p.ProductID ASC
  `;
  const [rows] = await getPool().query(sql);
  res.json({ sql: sql.trim(), count: rows.length, report: rows });
}));

// #10  The product with the highest stock quantity (ORDER BY + LIMIT 1).
router.get('/highest-stock', asyncHandler(async (req, res) => {
  const sql = `
    SELECT ProductID, ProductName, Price, StockQuantity
    FROM Products
    ORDER BY StockQuantity DESC, ProductID ASC
    LIMIT 1
  `;
  const [rows] = await getPool().query(sql);
  if (rows.length === 0) return res.status(404).json({ error: 'There are no products yet.' });
  return res.json({ sql: sql.trim(), product: rows[0] });
}));

// #11  Suppliers whose name starts with 'F' (LIKE 'F%').
router.get('/suppliers-starting-with-f', asyncHandler(async (req, res) => {
  const sql = `
    SELECT SupplierID, SupplierName, ContactNumber
    FROM Suppliers
    WHERE SupplierName LIKE 'F%'
    ORDER BY SupplierName ASC
  `;
  const [rows] = await getPool().query(sql);
  res.json({ sql: sql.trim(), count: rows.length, suppliers: rows });
}));

// #12  Products that have never been sold (LEFT JOIN + IS NULL).
router.get('/never-sold', asyncHandler(async (req, res) => {
  const sql = `
    SELECT p.ProductID, p.ProductName, p.Price, p.StockQuantity
    FROM Products p
    LEFT JOIN Sales s ON s.ProductID = p.ProductID
    WHERE s.SaleID IS NULL
    ORDER BY p.ProductID ASC
  `;
  const [rows] = await getPool().query(sql);
  res.json({ sql: sql.trim(), count: rows.length, products: rows });
}));

// #13  All sales with the product name, quantity sold and sale date (INNER JOIN).
router.get('/sales-details', asyncHandler(async (req, res) => {
  const sql = `
    SELECT s.SaleID,
           p.ProductName,
           s.QuantitySold,
           s.SaleDate
    FROM Sales s
    INNER JOIN Products p ON p.ProductID = s.ProductID
    ORDER BY s.SaleDate ASC, s.SaleID ASC
  `;
  const [rows] = await getPool().query(sql);
  res.json({ sql: sql.trim(), count: rows.length, sales: rows });
}));

module.exports = router;
