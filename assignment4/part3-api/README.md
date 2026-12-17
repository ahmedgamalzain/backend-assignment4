# Assignment 4 - Part 3 - Store API (Node.js + Express + MySQL)

RESTful API for a small retail store: products, suppliers and sales.

---

## Before you run it - what to check on your machine

1. **MySQL must be running.** In XAMPP Control Panel press **Start** next to MySQL.
2. **Database login.** The defaults are XAMPP's: user `root`, **empty password**, host `localhost`, port `3306`.
   If your MySQL root has a password, open `.env` and put it in `DB_PASSWORD=...`.
   If MySQL runs on another port, change `DB_PORT`.
3. **Node.js 18 or newer** (`node -v`). The project was tested on Node 22.
4. **Port 3000 free** for the API. If it is busy, change `PORT` in `.env`.
5. On Windows PowerShell, if `npm` is blocked by the execution policy, run `npm.cmd install` and `npm.cmd start`.

Nothing else needs installing: the database `store_db` and its three tables are created automatically the first time the server starts.

---

## Setup (3 commands)

```bash
cd part3-api
npm install
copy .env.example .env      :: macOS/Linux: cp .env.example .env
npm start
```

You should see:

```
Connected to MySQL. Database "store_db" and its tables are ready.
API running on http://localhost:3000
```

`.env` is optional: if it is missing, the code falls back to the XAMPP defaults above.

---

## Files

| File | What it does |
| --- | --- |
| `server.js` | Entry point: loads `.env`, mounts every router, starts Express, and prints a map of all endpoints on `GET /`. |
| `src/config/db.js` | Item 1: creates the `mysql2/promise` pool, creates the database if it does not exist, then creates the three tables. |
| `src/routes/products.js` | Items 2, 7, 8: products CRUD, update Bread's price, delete Eggs. |
| `src/routes/suppliers.js` | Item 3: suppliers CRUD. |
| `src/routes/sales.js` | Item 4: record a sale, list sales, list the sales of one product. |
| `src/routes/schema.js` | Item 5: add / remove the Category column, change ContactNumber to VARCHAR(15), add NOT NULL to ProductName. |
| `src/routes/seed.js` + `src/services/seedData.js` | Item 6: insert FreshFoods, Milk/Bread/Eggs and the Milk sale. Safe to run twice. |
| `src/routes/reports.js` | Items 9-13: the five reporting queries. Each response includes the SQL it ran. |
| `src/routes/admin.js` | Items 14-16: create `store_manager`, revoke UPDATE, grant DELETE on Sales only. |
| `src/middleware/errorHandler.js` | Turns MySQL errors into readable JSON (`ER_DUP_ENTRY`, `ER_ROW_IS_REFERENCED_2`, ...). |
| `src/utils/http.js` | `httpError`, `asyncHandler` and `parseId` helpers used by every route. |
| `sql/01-schema.sql` | The table definitions, run automatically at startup. Also usable by hand in phpMyAdmin. |
| `sql/02-store-manager.sql` | Items 14-16 as a plain SQL script, if you prefer running them in phpMyAdmin. |
| `scripts/seed.js` | Item 6 from the terminal: `npm run seed`. |
| `postman/Assignment4.postman_collection.json` | Every endpoint ready to send, grouped by item number. |
| `.env.example` | The settings to copy into `.env`. |

---

## Endpoints

| Item | Method | Path | Body / notes |
| --- | --- | --- | --- |
| 1 | - | automatic | Database and tables are created on startup |
| 2.1 | POST | `/api/products` | `{"ProductName":"Coffee","Price":45.5,"StockQuantity":12,"SupplierID":1}` |
| 2.2 | GET | `/api/products` | |
| 2.3 | GET | `/api/products/:id` | |
| 2.4 | PUT | `/api/products/:id` | any of `ProductName`, `Price`, `StockQuantity`, `SupplierID` |
| 2.5 | DELETE | `/api/products/:id` | |
| 3.1 | POST | `/api/suppliers` | `{"SupplierName":"FreshFoods","ContactNumber":"01001234567"}` |
| 3.2 | GET | `/api/suppliers` | |
| 3.3 | GET | `/api/suppliers/:id` | extra, handy for checking an update |
| 3.4 | PUT | `/api/suppliers/:id` | any of `SupplierName`, `ContactNumber` |
| 3.5 | DELETE | `/api/suppliers/:id` | its products stay, with `SupplierID = NULL` |
| 4.1 | POST | `/api/sales` | `{"ProductID":1,"QuantitySold":2,"SaleDate":"2025-05-20"}` |
| 4.2 | GET | `/api/sales` | |
| 4.3 | GET | `/api/sales/product/:productId` | |
| 5.1 | POST | `/api/schema/products/category` | adds `Category VARCHAR(100)` |
| 5.2 | DELETE | `/api/schema/products/category` | drops the column |
| 5.3 | PUT | `/api/schema/suppliers/contact-number` | `ContactNumber` becomes `VARCHAR(15)` |
| 5.4 | PUT | `/api/schema/products/product-name-not-null` | `ProductName` becomes `NOT NULL` |
| 6 | POST | `/api/seed` | also `npm run seed` |
| 7 | PUT | `/api/products/name/Bread/price` | body optional, `{"Price":25.00}` by default |
| 8 | DELETE | `/api/products/name/Eggs` | |
| 9 | GET | `/api/reports/total-sold-per-product` | `SUM` + `GROUP BY`, products never sold show 0 |
| 10 | GET | `/api/reports/highest-stock` | `ORDER BY StockQuantity DESC LIMIT 1` |
| 11 | GET | `/api/reports/suppliers-starting-with-f` | `LIKE 'F%'` |
| 12 | GET | `/api/reports/never-sold` | `LEFT JOIN` + `IS NULL` |
| 13 | GET | `/api/reports/sales-details` | `INNER JOIN` for product name, quantity, date |
| 14 | POST | `/api/admin/store-manager` | creates the user, grants SELECT, INSERT, UPDATE |
| 15 | POST | `/api/admin/store-manager/revoke-update` | takes UPDATE away |
| 16 | POST | `/api/admin/store-manager/grant-delete-sales` | grants DELETE on `Sales` only |
| - | GET | `/api/admin/store-manager/grants` | shows the account's current grants |

### Suggested order for a demo or a screenshot

1. `POST /api/seed` (item 6) - fills the store with FreshFoods, Milk, Bread, Eggs and one sale.
2. `GET /api/products`, then items 2.3, 2.4 on one product.
3. `POST /api/sales` (item 4.1), then the two GETs of item 4.
4. Item 5 in order: add Category, drop Category, change ContactNumber, add NOT NULL.
5. Item 7, then item 8.
6. Items 9 to 13.
7. Items 14, 15, 16 and the grants check.

Item 8 deletes Eggs, so run the reports before it if you want Eggs to appear in them.

---

## Design decisions worth knowing

- **Foreign keys:** `Products.SupplierID` is `ON DELETE SET NULL`, so a supplier can be deleted without losing its products. `Sales.ProductID` is `ON DELETE CASCADE`, so deleting a product removes its sales rows.
- **ProductName starts nullable** and `ContactNumber` starts as `TEXT`, on purpose: item 5 has something real to change. After item 5 they are `NOT NULL` and `VARCHAR(15)`.
- **Recording a sale does not change StockQuantity.** The assignment defines stock and sales as separate facts; adding the subtraction would change the numbers the reports are expected to show.
- **Seed is idempotent.** `POST /api/seed` twice does not duplicate FreshFoods, the three products or the sale.
- **Item 14-16 need the root account.** Creating users and changing privileges requires `GRANT OPTION`, so those endpoints run on the same pool as everything else (root by default). The new account's name, host and password come from `.env`.
- **`dateStrings` and `decimalNumbers`** are on in the pool, so `SaleDate` comes back as `"2025-05-20"` and `Price` as `25` instead of a JS Date and a string.

---

## Troubleshooting

| Message | Fix |
| --- | --- |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL is not running. Start it in the XAMPP panel. |
| `Access denied for user 'root'@'localhost'` | Your root has a password: put it in `DB_PASSWORD` in `.env`. |
| `EADDRINUSE :::3000` | Another program uses port 3000. Change `PORT` in `.env`. |
| Settings are ignored | The file must be named exactly `.env` (no `.txt`). In Notepad use "Save as > All files", or create it in VS Code. |
| `npm` blocked in PowerShell | Use `npm.cmd install` and `npm.cmd start`. |
| MySQL starts but XAMPP says port 3306 busy | A Windows MySQL service is already running on 3306; stop one of them, or set `DB_PORT` to the one you use. |

XAMPP ships MariaDB, not Oracle MySQL. Every statement in this project works on both.
