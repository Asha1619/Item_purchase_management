# Item Purchase Management

Simple full-stack project (React + Express + MySQL) for managing item types, items, purchases, and stock.

## Project Structure

- `backend/` - Express.js API
- `frontend/` - React (Vite) UI
- `database/` - MySQL schema and sample data

## Prerequisites

- Node.js (LTS)
- MySQL Server

## 1) Database Setup

1. Open MySQL (Workbench / phpMyAdmin / MySQL CLI).
2. Run the SQL file:
   - `database/schema.sql`
3. (Optional) Run sample data:
   - `database/sample_data.sql`

This creates the database `item_purchase_db` and required tables.

## 2) Backend Setup (Simple)

1. Open terminal in `backend/`
2. Install packages (already done if `node_modules` exists):
   ```bash
   npm install
   ```
3. Check `.env` and update MySQL password if needed:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=item_purchase_db
   DB_PORT=3306
   ```
4. Start backend:
   ```bash
   npm run dev
   ```
   (or `npm start`)

Backend runs on: `http://localhost:5000`

## 3) Frontend Setup

1. Open terminal in `frontend/`
2. Install packages (already done if `node_modules` exists):
   ```bash
   npm install
   ```
3. Start frontend:
   ```bash
   npm run dev
   ```

Frontend runs on: `http://localhost:5173`

## API Endpoints (Backend)

- `GET /api/item-types`
- `POST /api/item-types`
- `PUT /api/item-types/:id`
- `DELETE /api/item-types/:id`

- `GET /api/items`
- `GET /api/items/:id`
- `POST /api/items`
- `PUT /api/items/:id`
- `DELETE /api/items/:id`

- `GET /api/purchases`
- `GET /api/purchases/:id`
- `POST /api/purchases`
- `GET /api/purchases/stock/summary`

## Notes (Simple Beginner Setup)

- The backend uses a MySQL connection pool (`mysql2/promise`).
- Purchase creation uses a transaction:
  - saves purchase
  - saves purchase items
  - updates item stock quantities
- If your frontend can't connect, confirm backend is running on port `5000`.
- If DB connection fails, check `.env` values (especially `DB_PASSWORD`).
