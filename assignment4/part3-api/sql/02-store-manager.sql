-- Assignment 4 - Part 3 - items 14, 15 and 16 as a plain SQL script.
-- Run it as root (phpMyAdmin > SQL, or: mysql -u root < 02-store-manager.sql).
-- The API can do the same thing over HTTP: see src/routes/admin.js.
--
-- Change the password below before you use this outside your own machine.

-- #14 Create the user store_manager and grant SELECT, INSERT and UPDATE on every table.
CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'StoreManager@123';
GRANT SELECT, INSERT, UPDATE ON store_db.* TO 'store_manager'@'localhost';

-- #15 Take the UPDATE permission away again.
REVOKE UPDATE ON store_db.* FROM 'store_manager'@'localhost';

-- #16 Give DELETE back, but only on the Sales table.
GRANT DELETE ON store_db.Sales TO 'store_manager'@'localhost';

-- Show what the user ends up with.
SHOW GRANTS FOR 'store_manager'@'localhost';
