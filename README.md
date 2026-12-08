# Item Purchase Management

A simple full-stack **Item Purchase Management** web application for managing item categories, items, purchases, and current stock.  
This project was built as a fresher-level full-stack assignment using **React (Vite)**, **Node.js/Express**, and **MySQL**.

## Features

- **Dashboard**: quick overview of total item types, items, and purchases.
- **Item Types**: create, view, update, and delete item categories.
- **Items**: add, edit, view, delete, and list items.
- **Opening Stock (In-hand Qty)**: set initial stock when adding an item (and update later if needed).
- **Purchases**: create purchase entries with multiple line items.
- **Automatic Stock Update**: stock quantity increases automatically when a purchase is created.
- **Stock View**: view current in-hand stock for items.
- **Simple REST API**: Express backend with MySQL database.

## Tech Stack

- **Frontend**: React, Vite, React Router, Axios
- **Backend**: Node.js, Express.js, mysql2, dotenv, cors
- **Database**: MySQL

## Project Structure

```text
item-purchase-management/
├── backend/                 # Express.js backend
│   ├── config/              # Database connection
│   ├── controllers/         # Request/business logic
│   ├── routes/              # API routes
│   ├── middleware/          # Error handling middleware
│   ├── server.js            # Backend entry point
│   ├── .env.example         # Environment variable template
│   └── package.json
├── frontend/                # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # App pages/screens
│   │   ├── services/        # API service functions
│   │   └── styles/          # CSS styles
│   └── package.json
├── database/                # SQL files
│   ├── schema.sql           # Database + table creation
│   └── sample_data.sql      # Sample records (optional)
└── README.md
```

## Prerequisites

- Node.js (LTS recommended)
- MySQL Server 8.0+ (or compatible MySQL/MariaDB)

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Asha1619/Item_purchase_management.git
cd Item_purchase_management
```

### 2. Set up the database (MySQL)

1. Open MySQL Workbench / MySQL CLI.
2. Run the schema file:
   - `database/schema.sql`
3. (Optional) Run sample data:
   - `database/sample_data.sql`

This creates the database `item_purchase_db` and required tables.

### 3. Configure and run the backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (you can copy from `.env.example`):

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

Backend runs at: `http://localhost:5000`

### 4. Configure and run the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

> The frontend API base URL is configured in `frontend/src/services/api.js` (defaults to `http://localhost:5000/api`).

## How to Use (Basic Flow)

1. Create **Item Types** (e.g., Electronics, Stationery).
2. Add **Items** and enter **Opening Stock (In-hand Qty)** if available.
3. Create a **Purchase** to record supplier purchases.
4. View **Purchases** and **Stock** to confirm stock updates.

## API Endpoints

### Item Types
- `GET /api/item-types` - Get all item types
- `GET /api/item-types/:id` - Get item type by ID
- `POST /api/item-types` - Create item type
- `PUT /api/item-types/:id` - Update item type
- `DELETE /api/item-types/:id` - Delete item type

### Items
- `GET /api/items` - Get all items
- `GET /api/items/:id` - Get item by ID
- `POST /api/items` - Create item (supports `stock_quantity` / opening stock)
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Purchases / Stock
- `GET /api/purchases` - Get all purchases
- `GET /api/purchases/:id` - Get purchase details (with items)
- `POST /api/purchases` - Create purchase (also updates item stock)
- `GET /api/purchases/stock/summary` - Get stock summary

## Notes

- Do not commit your real `.env` file (it contains database credentials).
- Purchase creation uses a database transaction to save purchase details and update stock safely.
- If the frontend cannot load data, make sure the backend is running and the database credentials in `backend/.env` are correct.

## Author

**Asha** (Asha1619)  
GitHub: https://github.com/Asha1619
