USE item_purchase_db;

INSERT INTO item_types (type_name) VALUES
('Electronics'),
('Furniture'),
('Stationery');

INSERT INTO items (item_code, name, item_type_id, purchase_date, stock_available, cost_price, active) VALUES
('ITM-001', 'Laptop', 1, '2026-12-01', 10, 45000.00, 1),
('ITM-002', 'Mouse', 1, '2026-12-01', 20, 500.00, 1),
('ITM-003', 'Keyboard', 1, '2026-12-01', 15, 750.00, 1),
('ITM-004', 'Chair', 2, '2026-12-01', 15, 2500.00, 1);
