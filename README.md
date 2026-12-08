# Item Purchase Management

This is a simple full-stack project I built using **React**, **Node.js (Express)**, and **MySQL**.  
It helps manage item types, items, purchases, and stock.

## What this project can do

- Add, edit, view, and delete item types
- Add, edit, view, and delete items
- Add opening stock (in-hand quantity) when creating an item
- Create purchase records
- Automatically increase stock when a purchase is made
- View stock details

## Technologies Used

- Frontend: React (Vite)
- Backend: Node.js, Express.js
- Database: MySQL

## Project Folders

- `frontend/` - React app
- `backend/` - Express API
- `database/` - SQL files (`schema.sql`, `sample_data.sql`)

## How to Run This Project

### 1. Database Setup

1. Open MySQL Workbench / MySQL.
2. Run `database/schema.sql`.
3. (Optional) Run `database/sample_data.sql` for sample data.

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend` folder:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=item_purchase_db
DB_PORT=3306
```

Run backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Basic Flow

1. Add Item Type
2. Add Item (with opening stock)
3. Create Purchase
4. Check Stock page

## API (Main)

- `/api/item-types`
- `/api/items`
- `/api/purchases`
- `/api/purchases/stock/summary`

## Note

- Do not upload `.env` file to GitHub.
- Make sure MySQL is running before starting backend.
