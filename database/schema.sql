-- Item & Purchase Management System
-- MySQL schema for a fresh installation.

CREATE DATABASE IF NOT EXISTS item_purchase_db;
USE item_purchase_db;

-- Item Types
CREATE TABLE IF NOT EXISTS item_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type_name VARCHAR(100) NOT NULL UNIQUE
);

-- Item Master
CREATE TABLE IF NOT EXISTS items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_code VARCHAR(50) NULL,
  name VARCHAR(150) NOT NULL,
  item_type_id INT NOT NULL,
  purchase_date DATE NOT NULL,
  stock_available INT NOT NULL DEFAULT 0,
  cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_items_stock_non_negative CHECK (stock_available >= 0),
  CONSTRAINT chk_items_cost_price_non_negative CHECK (cost_price >= 0),
  CONSTRAINT fk_items_item_type
    FOREIGN KEY (item_type_id) REFERENCES item_types(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

-- Purchase / Order header
CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(30) NOT NULL UNIQUE,
  customer_name VARCHAR(150) NULL,
  purchase_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Items belonging to a Purchase
CREATE TABLE IF NOT EXISTS purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT NOT NULL,
  cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_purchase_items_qty_positive CHECK (quantity > 0),
  CONSTRAINT chk_purchase_items_cost_non_negative CHECK (cost_price >= 0),
  CONSTRAINT chk_purchase_items_selling_non_negative CHECK (selling_price >= 0),
  CONSTRAINT fk_purchase_items_purchase
    FOREIGN KEY (purchase_id) REFERENCES purchases(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_purchase_items_item
    FOREIGN KEY (item_id) REFERENCES items(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE INDEX idx_items_item_type_id ON items(item_type_id);
CREATE INDEX idx_purchase_items_purchase_id ON purchase_items(purchase_id);
CREATE INDEX idx_purchase_items_item_id ON purchase_items(item_id);
