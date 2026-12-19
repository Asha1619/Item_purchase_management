USE item_purchase_db;

INSERT INTO item_types (type_name) VALUES
('Electronics'),
('Furniture'),
('Stationery');

INSERT INTO items (name, item_type_id, purchase_date, stock_available, active) VALUES
('Laptop', 1, '2026-12-01', 10, 1),
('Mouse', 1, '2026-12-01', 20, 1),
('Keyboard', 1, '2026-12-01', 15, 1),
('Chair', 2, '2026-12-01', 15, 1);
