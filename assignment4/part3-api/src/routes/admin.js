// Assignment 4 - Part 3
// #14, #15, #16  Administrative endpoints for the MySQL user "store_manager".
// These statements run on the connection pool, which connects as root, because
// only an account with the GRANT OPTION can create users and change privileges.
const express = require('express');
const mysql = require('mysql2');
const { getPool, DB_NAME } = require('../config/db');
const { asyncHandler } = require('../utils/http');

const router = express.Router();

const USER_NAME = process.env.STORE_MANAGER_USER || 'store_manager';
const USER_HOST = process.env.STORE_MANAGER_HOST || 'localhost';
const USER_PASSWORD = process.env.STORE_MANAGER_PASSWORD || 'StoreManager@123';

// MySQL does not accept ? placeholders in CREATE USER / GRANT, so the names and
// the password are escaped with mysql2 before they go into the statement.
const ACCOUNT = `${mysql.escape(USER_NAME)}@${mysql.escape(USER_HOST)}`;

async function showGrants() {
  const [rows] = await getPool().query(`SHOW GRANTS FOR ${ACCOUNT}`);
  return rows.map((row) => Object.values(row)[0]);
}

// #14  Create store_manager and grant SELECT, INSERT and UPDATE on all tables.
//      GET-style safety: calling it again only re-applies the grants.
router.post('/store-manager', asyncHandler(async (req, res) => {
  const pool = getPool();

  await pool.query(`CREATE USER IF NOT EXISTS ${ACCOUNT} IDENTIFIED BY ${mysql.escape(USER_PASSWORD)}`);
  await pool.query(`GRANT SELECT, INSERT, UPDATE ON \`${DB_NAME}\`.* TO ${ACCOUNT}`);

  res.status(201).json({
    message: `User ${USER_NAME}@${USER_HOST} exists with SELECT, INSERT and UPDATE on every table of ${DB_NAME}.`,
    grants: await showGrants(),
  });
}));

// #15  Revoke UPDATE from store_manager.
router.post('/store-manager/revoke-update', asyncHandler(async (req, res) => {
  await getPool().query(`REVOKE UPDATE ON \`${DB_NAME}\`.* FROM ${ACCOUNT}`);
  res.json({
    message: `UPDATE was revoked from ${USER_NAME}@${USER_HOST}.`,
    grants: await showGrants(),
  });
}));

// #16  Grant DELETE, but only on the Sales table.
router.post('/store-manager/grant-delete-sales', asyncHandler(async (req, res) => {
  await getPool().query(`GRANT DELETE ON \`${DB_NAME}\`.Sales TO ${ACCOUNT}`);
  res.json({
    message: `DELETE on ${DB_NAME}.Sales was granted to ${USER_NAME}@${USER_HOST}.`,
    grants: await showGrants(),
  });
}));

// Extra: what the account is allowed to do right now.
router.get('/store-manager/grants', asyncHandler(async (req, res) => {
  res.json({ user: `${USER_NAME}@${USER_HOST}`, grants: await showGrants() });
}));

module.exports = router;
