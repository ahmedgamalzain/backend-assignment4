-- Assignment 4 - Part 3 - database schema for the small retail store.
-- The app runs these statements on startup (see src/config/db.js), so you can
-- also paste them into phpMyAdmin > SQL if you prefer to create the tables by hand.

-- Suppliers must be created before Products, because Products points at it.
CREATE TABLE IF NOT EXISTS Suppliers (
  SupplierID INT AUTO_INCREMENT PRIMARY KEY,
  SupplierName VARCHAR(255) NOT NULL,
  -- TEXT for now: item 5.3 changes it to VARCHAR(15).
  ContactNumber TEXT
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS Products (
  ProductID INT AUTO_INCREMENT PRIMARY KEY,
  -- Nullable for now: item 5.4 adds the NOT NULL constraint.
  ProductName VARCHAR(255) NULL,
  Price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  StockQuantity INT NOT NULL DEFAULT 0,
  SupplierID INT NULL,
  CONSTRAINT fk_products_supplier
    FOREIGN KEY (SupplierID) REFERENCES Suppliers (SupplierID)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE = InnoDB;

-- Sales must be created last, because it points at Products.
CREATE TABLE IF NOT EXISTS Sales (
  SaleID INT AUTO_INCREMENT PRIMARY KEY,
  ProductID INT NOT NULL,
  QuantitySold INT NOT NULL,
  SaleDate DATE NOT NULL,
  CONSTRAINT fk_sales_product
    FOREIGN KEY (ProductID) REFERENCES Products (ProductID)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE = InnoDB;
