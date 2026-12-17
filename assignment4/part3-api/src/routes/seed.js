// Assignment 4 - Part 3
// #6  POST /api/seed - inserts the starting data (supplier, three products, one sale).
const express = require('express');
const { asyncHandler } = require('../utils/http');
const { seedStoreData } = require('../services/seedData');

const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  const result = await seedStoreData();
  res.status(201).json({
    message: 'Seed data is in place.',
    created: result.created,
    skipped: result.skipped,
    supplier: result.supplier,
  });
}));

module.exports = router;
