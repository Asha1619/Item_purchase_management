USE item_purchase_db;

INSERT INTO item_types (name, description) VALUES
('Electronics', 'Electronic items and accessories'),
('Stationery', 'Office and school stationery'),
('Groceries', 'Daily grocery items');

INSERT INTO items (name, sku, item_type_id, unit, price, description, stock_quantity) VALUES
('USB Keyboard', 'ELEC-001', 1, 'pcs', 850.00, 'Wired USB keyboard', 10),
('A4 Notebook', 'STAT-001', 2, 'pcs', 60.00, '200 pages notebook', 50),
('Ball Pen', 'STAT-002', 2, 'pcs', 10.00, 'Blue ball pen', 100);
