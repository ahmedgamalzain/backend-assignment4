// Assignment 4 - Part 3
// #1  MySQL connection pool with mysql2/promise.
//     On startup this file:
//       a) connects without a database and runs CREATE DATABASE IF NOT EXISTS,
//       b) opens the pool on that database,
//       c) creates the Suppliers, Products and Sales tables (sql/01-schema.sql).
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'store_db';

// The name goes inside backticks in the SQL below, so keep it to safe characters.
if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  throw new Error(`DB_NAME "${DB_NAME}" is not a valid database name (letters, digits and _ only).`);
}

const baseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  // XAMPP's root user has no password by default, so '' is the fallback.
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
};

let pool = null;

function getPool() {
  if (!pool) {
    throw new Error('The database pool is not ready yet. Call initDatabase() before using getPool().');
  }
  return pool;
}

// Reads sql/01-schema.sql and splits it into single statements, so we do not
// need multipleStatements: true on the connection.
function readSchemaStatements() {
  const file = path.join(__dirname, '..', '..', 'sql', '01-schema.sql');
  return fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function initDatabase() {
  const bootstrap = await mysql.createConnection(baseConfig);
  try {
    await bootstrap.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrap.end();
  }

  pool = mysql.createPool({
    ...baseConfig,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true, // DATE columns come back as '2025-05-20', not a JS Date
    decimalNumbers: true, // DECIMAL columns come back as numbers, not strings
  });

  for (const statement of readSchemaStatements()) {
    await pool.query(statement);
  }

  return pool;
}

module.exports = { initDatabase, getPool, DB_NAME, baseConfig };
