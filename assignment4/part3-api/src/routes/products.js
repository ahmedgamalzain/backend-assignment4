// Assignment 4 - Part 3
// #2  CRUD endpoints for the Products table.
// #7  Update the price of a product by name (Bread -> 25.00).
// #8  Delete a product by name (Eggs).
const express = require('express');
const { getPool } = require('../config/db');
const { asyncHandler, httpError, parseId } = require('../utils/http');

const router = express.Router();

const SELECT_PRODUCTS = `
  SELECT p.ProductID, p.ProductName, p.Price, p.StockQuantity, p.SupplierID, s.SupplierName
  FROM Products p
  LEFT JOIN Suppliers s ON s.SupplierID = p.SupplierID
`;

// Validates the body of a create/update request.
// partial = true (PUT) means "only the fields the client sent".
function readProduct(body, { partial = false } = {}) {
  const input = body || {};
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);
  const data = {};

  if (!partial || has('ProductName')) {
    const name = typeof input.ProductName === 'string' ? input.ProductName.trim() : '';
    if (!name) throw httpError(400, 'ProductName is required and cannot be empty.');
    data.ProductName = name;
  }

  if (!partial || has('Price')) {
    const price = Number(input.Price);
    if (!Number.isFinite(price) || price < 0) throw httpError(400, 'Price must be a number greater than or equal to 0.');
    data.Price = price;
  }

  if (!partial || has('StockQuantity')) {
    const stock = input.StockQuantity === undefined ? 0 : Number(input.StockQuantity);
    if (!Number.isInteger(stock) || stock < 0) {
      throw httpError(400, 'StockQuantity must be a whole number greater than or equal to 0.');
    }
    data.StockQuantity = stock;
  }

  if (has('SupplierID')) {
    if (input.SupplierID === null) {
      data.SupplierID = null;
    } else {
      const supplierId = Number(input.SupplierID);
      if (!Number.isInteger(supplierId) || supplierId <= 0) {
        throw httpError(400, 'SupplierID must be a positive whole number.');
      }
      data.SupplierID = supplierId;
    }
  } else if (!partial) {
    data.SupplierID = null;
  }

  return data;
}

async function findProduct(id) {
  const [rows] = await getPool().query(`${SELECT_PRODUCTS} WHERE p.ProductID = ?`, [id]);
  return rows[0] || null;
}

// #2.1  Create a product - POST /api/products
router.post('/', asyncHandler(async (req, res) => {
  const data = readProduct(req.body);
  const [result] = await getPool().query(
    'INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)',
    [data.ProductName, data.Price, data.StockQuantity, data.SupplierID]
  );
  res.status(201).json(await findProduct(result.insertId));
}));

// #2.2  Retrieve all products - GET /api/products
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await getPool().query(`${SELECT_PRODUCTS} ORDER BY p.ProductID`);
  res.json({ count: rows.length, products: rows });
}));

// #2.3  Retrieve a product by ID - GET /api/products/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await findProduct(parseId(req.params.id, 'ProductID'));
  if (!product) throw httpError(404, 'No product with that ProductID.');
  res.json(product);
}));

// #2.4  Update a product - PUT /api/products/:id
router.put('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'ProductID');
  if (!(await findProduct(id))) throw httpError(404, 'No product with that ProductID.');

  const data = readProduct(req.body, { partial: true });
  const fields = Object.keys(data);
  if (fields.length === 0) {
    throw httpError(400, 'Send at least one of ProductName, Price, StockQuantity, SupplierID.');
  }

  const setSql = fields.map((field) => `${field} = ?`).join(', ');
  await getPool().query(`UPDATE Products SET ${setSql} WHERE ProductID = ?`, [
    ...fields.map((field) => data[field]),
    id,
  ]);
  res.json(await findProduct(id));
}));

// #2.5  Delete a product - DELETE /api/products/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'ProductID');
  const product = await findProduct(id);
  if (!product) throw httpError(404, 'No product with that ProductID.');

  await getPool().query('DELETE FROM Products WHERE ProductID = ?', [id]);
  res.json({ message: 'Product deleted.', product });
}));

// #7  Update the price of a product by name - PUT /api/products/name/Bread/price
//     Body is optional: {"Price": 25.00}. Without a body it uses 25.00.
router.put('/name/:productName/price', asyncHandler(async (req, res) => {
  const productName = String(req.params.productName).trim();
  const input = req.body || {};
  const rawPrice = input.Price !== undefined ? input.Price : input.price;
  const price = rawPrice === undefined ? 25.0 : Number(rawPrice);
  if (!Number.isFinite(price) || price < 0) throw httpError(400, 'Price must be a number greater than or equal to 0.');

  const [existing] = await getPool().query('SELECT ProductID FROM Products WHERE ProductName = ?', [productName]);
  if (existing.length === 0) throw httpError(404, `No product called "${productName}".`);

  await getPool().query('UPDATE Products SET Price = ? WHERE ProductName = ?', [price, productName]);
  const [rows] = await getPool().query(`${SELECT_PRODUCTS} WHERE p.ProductName = ?`, [productName]);
  res.json({ message: `The price of ${productName} is now ${price}.`, products: rows });
}));

// #8  Delete a product by name - DELETE /api/products/name/Eggs
router.delete('/name/:productName', asyncHandler(async (req, res) => {
  const productName = String(req.params.productName).trim();
  const [rows] = await getPool().query(`${SELECT_PRODUCTS} WHERE p.ProductName = ?`, [productName]);
  if (rows.length === 0) throw httpError(404, `No product called "${productName}".`);

  const [result] = await getPool().query('DELETE FROM Products WHERE ProductName = ?', [productName]);
  res.json({ message: `Deleted ${result.affectedRows} row(s) for "${productName}".`, deleted: rows });
}));

module.exports = router;
