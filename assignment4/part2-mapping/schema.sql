-- Assignment 4 - Part 2
-- Relational schema (mapping) of the User / Product ERD from the assignment sheet.
--
-- How the ERD became these tables:
--   1. User   -> users    (strong entity, id is the primary key)
--   2. Product-> products (strong entity, id is the primary key)
--   3. phone was drawn as a multivalued attribute (double oval), so it moves to
--      its own table, user_phones, keyed by the user it belongs to.
--   4. Own is a 1:N relationship (one user owns many products), so the foreign
--      key user_id lives in products, the many side.
--
-- Tested on MySQL 8.0 and MariaDB 10.4 (XAMPP).

CREATE DATABASE IF NOT EXISTS erd_mapping
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE erd_mapping;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  firstName VARCHAR(50) NOT NULL,
  lastName VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  role VARCHAR(30) NOT NULL DEFAULT 'customer',
  password VARCHAR(255) NOT NULL
) ENGINE = InnoDB;

-- phone is multivalued in the ERD: a user can have more than one number.
CREATE TABLE IF NOT EXISTS user_phones (
  user_id INT NOT NULL,
  phone VARCHAR(20) NOT NULL,
  PRIMARY KEY (user_id, phone),
  CONSTRAINT fk_user_phones_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  isDeleted TINYINT(1) NOT NULL DEFAULT 0,
  -- The "Own" relationship: one user owns many products.
  user_id INT NOT NULL,
  CONSTRAINT fk_products_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE = InnoDB;

-- Quick check: the foreign keys that were created.
SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'erd_mapping' AND REFERENCED_TABLE_NAME IS NOT NULL;
