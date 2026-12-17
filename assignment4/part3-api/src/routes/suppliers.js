// Assignment 4 - Part 3
// #3  CRUD endpoints for the Suppliers table.
const express = require('express');
const { getPool } = require('../config/db');
const { asyncHandler, httpError, parseId } = require('../utils/http');

const router = express.Router();

function readSupplier(body, { partial = false } = {}) {
  const input = body || {};
  const has = (key) => Object.prototype.hasOwnProperty.call(input, key);
  const data = {};

  if (!partial || has('SupplierName')) {
    const name = typeof input.SupplierName === 'string' ? input.SupplierName.trim() : '';
    if (!name) throw httpError(400, 'SupplierName is required and cannot be empty.');
    data.SupplierName = name;
  }

  if (has('ContactNumber')) {
    if (input.ContactNumber === null) {
      data.ContactNumber = null;
    } else {
      const contact = String(input.ContactNumber).trim();
      if (!contact) throw httpError(400, 'ContactNumber cannot be an empty string. Send null to clear it.');
      data.ContactNumber = contact;
    }
  } else if (!partial) {
    data.ContactNumber = null;
  }

  return data;
}

async function findSupplier(id) {
  const [rows] = await getPool().query(
    'SELECT SupplierID, SupplierName, ContactNumber FROM Suppliers WHERE SupplierID = ?',
    [id]
  );
  return rows[0] || null;
}

// #3.1  Create a supplier - POST /api/suppliers
router.post('/', asyncHandler(async (req, res) => {
  const data = readSupplier(req.body);
  const [result] = await getPool().query(
    'INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)',
    [data.SupplierName, data.ContactNumber]
  );
  res.status(201).json(await findSupplier(result.insertId));
}));

// #3.2  Retrieve all suppliers - GET /api/suppliers
router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await getPool().query(
    'SELECT SupplierID, SupplierName, ContactNumber FROM Suppliers ORDER BY SupplierID'
  );
  res.json({ count: rows.length, suppliers: rows });
}));

// #3.3  Retrieve one supplier - GET /api/suppliers/:id  (extra, useful while testing)
router.get('/:id', asyncHandler(async (req, res) => {
  const supplier = await findSupplier(parseId(req.params.id, 'SupplierID'));
  if (!supplier) throw httpError(404, 'No supplier with that SupplierID.');
  res.json(supplier);
}));

// #3.4  Update supplier information - PUT /api/suppliers/:id
router.put('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'SupplierID');
  if (!(await findSupplier(id))) throw httpError(404, 'No supplier with that SupplierID.');

  const data = readSupplier(req.body, { partial: true });
  const fields = Object.keys(data);
  if (fields.length === 0) throw httpError(400, 'Send at least one of SupplierName, ContactNumber.');

  const setSql = fields.map((field) => `${field} = ?`).join(', ');
  await getPool().query(`UPDATE Suppliers SET ${setSql} WHERE SupplierID = ?`, [
    ...fields.map((field) => data[field]),
    id,
  ]);
  res.json(await findSupplier(id));
}));

// #3.5  Delete a supplier - DELETE /api/suppliers/:id
//       Its products stay, with SupplierID set to NULL (ON DELETE SET NULL).
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'SupplierID');
  const supplier = await findSupplier(id);
  if (!supplier) throw httpError(404, 'No supplier with that SupplierID.');

  await getPool().query('DELETE FROM Suppliers WHERE SupplierID = ?', [id]);
  res.json({ message: 'Supplier deleted. Its products now have SupplierID = NULL.', supplier });
}));

module.exports = router;
