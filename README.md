# Item & Purchase Management System

A simple full-stack application for managing **Item Types, Items, Purchases/Orders, and Stock Availability** using React, Node.js/Express, and MySQL.

## Features

- Create, view, update, and delete Item Types.
- Item Master with: Item Code, Item Name, Item Type, Purchase Date, Stock Available, Cost Price, and Active/Inactive status.
- Item actions: Create, View Details, Update, Activate/Deactivate, and Delete (only when the item has no purchase history).
- Create one Purchase/Order with a unique Order ID, Customer Name, purchase date, and multiple items/quantities.
- Enter a per-unit Selling Price for each purchase line; Total Selling Price is calculated as `quantity × selling price`.
- Backend validation: active item, positive quantity, sufficient stock, no negative stock, no duplicate items in one order.
- Purchase creation uses a MySQL transaction: save purchase + purchase items + deduct stock together.
- Purchase update adjusts stock using the difference between old and new quantity.
- Purchase Details page shows Order ID, Purchase Date, Item Type, Quantity, and current stock.
- Stock/Availability view: `> 0` = In Stock, `= 0` = Out of Stock.
- Purchases are historical records: **no delete button and no DELETE API**.

## Prerequisites

- Node.js **20.19+** (22 LTS recommended) and npm
- MySQL **8.0+**
- A MySQL user with permission to create/use a database

## Project Structure

```text
backend/     Express REST API
frontend/    React + Vite UI
database/    schema.sql and sample_data.sql
```

## 1. Database setup

Run the schema on a fresh MySQL installation:

```bash
mysql -u root -p < database/schema.sql
```

Optional sample data:

```bash
mysql -u root -p < database/sample_data.sql
```

The schema creates `item_purchase_db` with these tables:

- `item_types`
- `items`
- `purchases`
- `purchase_items`

## 2. Backend setup

```bash
cd backend
npm install
```

Create `backend/.env` from the example:

```bash
copy .env.example .env
```

Example configuration:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=item_purchase_db
DB_PORT=3306
```

Start the backend:

```bash
npm run dev
```

API base URL: `http://localhost:5000/api`

## 3. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

To point the frontend at a different API URL, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 4. API documentation

### Item Types

```http
GET    /api/item-types
GET    /api/item-types/:id
POST   /api/item-types
PUT    /api/item-types/:id
DELETE /api/item-types/:id
```

Create an item type:

```bash
curl -X POST http://localhost:5000/api/item-types ^
  -H "Content-Type: application/json" ^
  -d "{\"type_name\":\"Electronics\"}"
```

### Items

```http
GET    /api/items
GET    /api/items/:id
POST   /api/items
PUT    /api/items/:id
DELETE /api/items/:id
```

Create an item:

```bash
curl -X POST http://localhost:5000/api/items ^
  -H "Content-Type: application/json" ^
  -d "{\"item_code\":\"ITM-001\",\"name\":\"Laptop\",\"item_type_id\":1,\"purchase_date\":\"2026-12-01\",\"stock_available\":10,\"cost_price\":45000.00,\"active\":true}"
```

`DELETE /api/items/:id` returns `400` if the item was used in any purchase. Mark it Inactive instead.

### Purchases

```http
GET    /api/purchases
GET    /api/purchases/:id
POST   /api/purchases
PUT    /api/purchases/:id
```

There is **no** `DELETE /api/purchases/:id` endpoint.

Create a purchase:

```bash
curl -X POST http://localhost:5000/api/purchases ^
  -H "Content-Type: application/json" ^
  -d "{\"order_id\":\"PO-00001\",\"customer_name\":\"Asha\",\"purchase_date\":\"2026-12-10\",\"items\":[{\"item_id\":1,\"quantity\":2,\"selling_price\":50000.00},{\"item_id\":2,\"quantity\":5,\"selling_price\":650.00}]}"
```

Update a purchase:

```bash
curl -X PUT http://localhost:5000/api/purchases/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"order_id\":\"PO-00001\",\"customer_name\":\"Asha\",\"purchase_date\":\"2026-12-10\",\"items\":[{\"item_id\":1,\"quantity\":3,\"selling_price\":50000.00}]}"
```

### Example error responses

| Situation | Status | Message |
| --- | --- | --- |
| Missing item name | 400 | `Item name is required` |
| Invalid item type | 400 | `Invalid item type` |
| Item not found | 404 | `Item not found` |
| Inactive item | 400 | `Item is inactive and cannot be purchased` |
| Quantity <= 0 | 400 | `Quantity must be greater than zero` |
| Insufficient stock | 400 | `Insufficient stock; show available quantity` |
| Duplicate Order ID | 409 | `Order ID already exists` |
| Unexpected server error | 500 | `Internal server error` |

## 5. Manual test flow

1. Add Item Type: `Electronics`.
2. Add Item: `Laptop`, type `Electronics`, purchase date, stock `10`, Active.
3. Create Purchase `PO-00001` with Laptop quantity `2`.
4. Confirm stock becomes `8`.
5. Try a Purchase of `10` Laptops while only `8` are available: it must be rejected and stock remains `8`.
6. Update the purchase quantity from `2` to `5`: stock becomes `5`.
7. Update it from `5` to `2`: stock returns to `8`.
8. Try deleting Laptop: blocked because it has purchase history. Mark it Inactive instead.
9. Confirm the Inactive item cannot be selected for a new Purchase.

## 6. Deliverables

- Source code: `backend/`, `frontend/`, `database/`
- MySQL schema: `database/schema.sql`
- Sample data: `database/sample_data.sql`
- Setup/run instructions: this README
- API documentation: Section 4 above
- Screenshots: capture the running screens (Item Types, Items, Add/Edit Item, Item Details, Create Purchase, Purchase Details, Stock)
