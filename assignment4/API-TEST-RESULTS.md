# API test results

A full run of the API in the order of the assignment sheet, against a real MySQL server.

- Server: MySQL 8.0.46 on `127.0.0.1:3306` (XAMPP ships MariaDB, which accepts the same statements)
- Runtime: Node.js 22, Express 4, mysql2 3
- Database `store_db` and the three tables were created by the API on startup, then every request below was sent in order

Reproduce it: start the API, then send the requests in the order of `part3-api/postman/Assignment4.postman_collection.json`.

## item 6: seed

### `POST /api/seed`

`HTTP 201`

```json
{
    "message": "Seed data is in place.",
    "created": [
        "supplier FreshFoods (SupplierID 1)",
        "product Milk (ProductID 1)",
        "product Bread (ProductID 2)",
        "product Eggs (ProductID 3)",
        "sale of 2 x Milk on 2025-05-20 (SaleID 1)"
    ],
    "skipped": [],
    "supplier": {
        "SupplierID": 1,
        "SupplierName": "FreshFoods",
        "ContactNumber": "01001234567"
    }
}
```

## reports right after seeding (before items 7 and 8)

### `GET /api/reports/total-sold-per-product`

`HTTP 200`

```json
{
    "count": 3,
    "report": [
        {
            "ProductID": 1,
            "ProductName": "Milk",
            "TotalQuantitySold": 2
        },
        {
            "ProductID": 2,
            "ProductName": "Bread",
            "TotalQuantitySold": 0
        },
        {
            "ProductID": 3,
            "ProductName": "Eggs",
            "TotalQuantitySold": 0
        }
    ]
}
```

### `GET /api/reports/never-sold`

`HTTP 200`

```json
{
    "count": 2,
    "products": [
        {
            "ProductID": 2,
            "ProductName": "Bread",
            "Price": 10,
            "StockQuantity": 30
        },
        {
            "ProductID": 3,
            "ProductName": "Eggs",
            "Price": 20,
            "StockQuantity": 40
        }
    ]
}
```

## item 2: products CRUD

### `POST /api/products`

`HTTP 201`

```json
{
    "ProductID": 4,
    "ProductName": "Coffee",
    "Price": 45.5,
    "StockQuantity": 12,
    "SupplierID": 1,
    "SupplierName": "FreshFoods"
}
```

### `GET /api/products`

`HTTP 200`

```json
{
    "count": 4,
    "products": [
        {
            "ProductID": 1,
            "ProductName": "Milk",
            "Price": 15,
            "StockQuantity": 50,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        },
        {
            "ProductID": 2,
            "ProductName": "Bread",
            "Price": 10,
            "StockQuantity": 30,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        },
        {
            "ProductID": 3,
            "ProductName": "Eggs",
            "Price": 20,
            "StockQuantity": 40,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        },
        {
            "ProductID": 4,
            "ProductName": "Coffee",
            "Price": 45.5,
            "StockQuantity": 12,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        }
    ]
}
```

### `GET /api/products/1`

`HTTP 200`

```json
{
    "ProductID": 1,
    "ProductName": "Milk",
    "Price": 15,
    "StockQuantity": 50,
    "SupplierID": 1,
    "SupplierName": "FreshFoods"
}
```

### `PUT /api/products/4`

`HTTP 200`

```json
{
    "ProductID": 4,
    "ProductName": "Coffee",
    "Price": 49.99,
    "StockQuantity": 20,
    "SupplierID": 1,
    "SupplierName": "FreshFoods"
}
```

### `DELETE /api/products/4`

`HTTP 200`

```json
{
    "message": "Product deleted.",
    "product": {
        "ProductID": 4,
        "ProductName": "Coffee",
        "Price": 49.99,
        "StockQuantity": 20,
        "SupplierID": 1,
        "SupplierName": "FreshFoods"
    }
}
```

## item 3: suppliers CRUD

### `POST /api/suppliers`

`HTTP 201`

```json
{
    "SupplierID": 2,
    "SupplierName": "Test Vendor",
    "ContactNumber": "01111111111"
}
```

### `GET /api/suppliers`

`HTTP 200`

```json
{
    "count": 2,
    "suppliers": [
        {
            "SupplierID": 1,
            "SupplierName": "FreshFoods",
            "ContactNumber": "01001234567"
        },
        {
            "SupplierID": 2,
            "SupplierName": "Test Vendor",
            "ContactNumber": "01111111111"
        }
    ]
}
```

### `PUT /api/suppliers/2`

`HTTP 200`

```json
{
    "SupplierID": 2,
    "SupplierName": "Test Vendor",
    "ContactNumber": "01000000000"
}
```

### `DELETE /api/suppliers/2`

`HTTP 200`

```json
{
    "message": "Supplier deleted. Its products now have SupplierID = NULL.",
    "supplier": {
        "SupplierID": 2,
        "SupplierName": "Test Vendor",
        "ContactNumber": "01000000000"
    }
}
```

## item 4: sales

### `POST /api/sales`

`HTTP 201`

```json
{
    "SaleID": 2,
    "ProductID": 2,
    "ProductName": "Bread",
    "QuantitySold": 1,
    "SaleDate": "2025-06-01"
}
```

### `GET /api/sales`

`HTTP 200`

```json
{
    "count": 2,
    "sales": [
        {
            "SaleID": 1,
            "ProductID": 1,
            "ProductName": "Milk",
            "QuantitySold": 2,
            "SaleDate": "2025-05-20"
        },
        {
            "SaleID": 2,
            "ProductID": 2,
            "ProductName": "Bread",
            "QuantitySold": 1,
            "SaleDate": "2025-06-01"
        }
    ]
}
```

### `GET /api/sales/product/1`

`HTTP 200`

```json
{
    "product": "Milk",
    "count": 1,
    "sales": [
        {
            "SaleID": 1,
            "ProductID": 1,
            "ProductName": "Milk",
            "QuantitySold": 2,
            "SaleDate": "2025-05-20"
        }
    ]
}
```

## item 5: schema changes

### `POST /api/schema/products/category`

`HTTP 201`

```json
{
    "message": "Category column added to Products.",
    "columns": [
        {
            "Field": "ProductID",
            "Type": "int",
            "Null": "NO",
            "Key": "PRI"
        },
        {
            "Field": "ProductName",
            "Type": "varchar(255)",
            "Null": "YES",
            "Key": ""
        },
        {
            "Field": "Category",
            "Type": "varchar(100)",
            "Null": "YES",
            "Key": ""
        },
        {
            "Field": "Price",
            "Type": "decimal(10,2)",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "StockQuantity",
            "Type": "int",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "SupplierID",
            "Type": "int",
            "Null": "YES",
            "Key": "MUL"
        }
    ]
}
```

### `DELETE /api/schema/products/category`

`HTTP 200`

```json
{
    "message": "Category column removed from Products.",
    "columns": [
        {
            "Field": "ProductID",
            "Type": "int",
            "Null": "NO",
            "Key": "PRI"
        },
        {
            "Field": "ProductName",
            "Type": "varchar(255)",
            "Null": "YES",
            "Key": ""
        },
        {
            "Field": "Price",
            "Type": "decimal(10,2)",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "StockQuantity",
            "Type": "int",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "SupplierID",
            "Type": "int",
            "Null": "YES",
            "Key": "MUL"
        }
    ]
}
```

### `PUT /api/schema/suppliers/contact-number`

`HTTP 200`

```json
{
    "message": "Suppliers.ContactNumber is now VARCHAR(15).",
    "columns": [
        {
            "Field": "SupplierID",
            "Type": "int",
            "Null": "NO",
            "Key": "PRI"
        },
        {
            "Field": "SupplierName",
            "Type": "varchar(255)",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "ContactNumber",
            "Type": "varchar(15)",
            "Null": "YES",
            "Key": ""
        }
    ]
}
```

### `PUT /api/schema/products/product-name-not-null`

`HTTP 200`

```json
{
    "message": "Products.ProductName is now NOT NULL.",
    "columns": [
        {
            "Field": "ProductID",
            "Type": "int",
            "Null": "NO",
            "Key": "PRI"
        },
        {
            "Field": "ProductName",
            "Type": "varchar(255)",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "Price",
            "Type": "decimal(10,2)",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "StockQuantity",
            "Type": "int",
            "Null": "NO",
            "Key": ""
        },
        {
            "Field": "SupplierID",
            "Type": "int",
            "Null": "YES",
            "Key": "MUL"
        }
    ]
}
```

## item 7: Bread price

### `PUT /api/products/name/Bread/price`

`HTTP 200`

```json
{
    "message": "The price of Bread is now 25.",
    "products": [
        {
            "ProductID": 2,
            "ProductName": "Bread",
            "Price": 25,
            "StockQuantity": 30,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        }
    ]
}
```

## item 8: delete Eggs

### `DELETE /api/products/name/Eggs`

`HTTP 200`

```json
{
    "message": "Deleted 1 row(s) for \"Eggs\".",
    "deleted": [
        {
            "ProductID": 3,
            "ProductName": "Eggs",
            "Price": 20,
            "StockQuantity": 40,
            "SupplierID": 1,
            "SupplierName": "FreshFoods"
        }
    ]
}
```

## items 9-13: reports

### `GET /api/reports/total-sold-per-product`

`HTTP 200`

```json
{
    "count": 2,
    "report": [
        {
            "ProductID": 1,
            "ProductName": "Milk",
            "TotalQuantitySold": 2
        },
        {
            "ProductID": 2,
            "ProductName": "Bread",
            "TotalQuantitySold": 1
        }
    ]
}
```

### `GET /api/reports/highest-stock`

`HTTP 200`

```json
{
    "product": {
        "ProductID": 1,
        "ProductName": "Milk",
        "Price": 15,
        "StockQuantity": 50
    }
}
```

### `GET /api/reports/suppliers-starting-with-f`

`HTTP 200`

```json
{
    "count": 1,
    "suppliers": [
        {
            "SupplierID": 1,
            "SupplierName": "FreshFoods",
            "ContactNumber": "01001234567"
        }
    ]
}
```

### `GET /api/reports/never-sold`

`HTTP 200`

```json
{
    "count": 0,
    "products": []
}
```

### `GET /api/reports/sales-details`

`HTTP 200`

```json
{
    "count": 2,
    "sales": [
        {
            "SaleID": 1,
            "ProductName": "Milk",
            "QuantitySold": 2,
            "SaleDate": "2025-05-20"
        },
        {
            "SaleID": 2,
            "ProductName": "Bread",
            "QuantitySold": 1,
            "SaleDate": "2025-06-01"
        }
    ]
}
```

## items 14-16: store_manager

### `POST /api/admin/store-manager`

`HTTP 201`

```json
{
    "message": "User store_manager@localhost exists with SELECT, INSERT and UPDATE on every table of store_db.",
    "grants": [
        "GRANT USAGE ON *.* TO `store_manager`@`localhost`",
        "GRANT SELECT, INSERT, UPDATE ON `store_db`.* TO `store_manager`@`localhost`"
    ]
}
```

### `POST /api/admin/store-manager/revoke-update`

`HTTP 200`

```json
{
    "message": "UPDATE was revoked from store_manager@localhost.",
    "grants": [
        "GRANT USAGE ON *.* TO `store_manager`@`localhost`",
        "GRANT SELECT, INSERT ON `store_db`.* TO `store_manager`@`localhost`"
    ]
}
```

### `POST /api/admin/store-manager/grant-delete-sales`

`HTTP 200`

```json
{
    "message": "DELETE on store_db.Sales was granted to store_manager@localhost.",
    "grants": [
        "GRANT USAGE ON *.* TO `store_manager`@`localhost`",
        "GRANT SELECT, INSERT ON `store_db`.* TO `store_manager`@`localhost`",
        "GRANT DELETE ON `store_db`.`Sales` TO `store_manager`@`localhost`"
    ]
}
```

### `GET /api/admin/store-manager/grants`

`HTTP 200`

```json
{
    "user": "store_manager@localhost",
    "grants": [
        "GRANT USAGE ON *.* TO `store_manager`@`localhost`",
        "GRANT SELECT, INSERT ON `store_db`.* TO `store_manager`@`localhost`",
        "GRANT DELETE ON `store_db`.`Sales` TO `store_manager`@`localhost`"
    ]
}
```

## final table state
