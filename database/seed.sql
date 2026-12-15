
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE booking_lines;
TRUNCATE TABLE bookings;
TRUNCATE TABLE equipment;
TRUNCATE TABLE customers;
TRUNCATE TABLE categories;
TRUNCATE TABLE depots;
SET FOREIGN_KEY_CHECKS = 1;
-- !---------------------------------------------------------
USE nordicrent;

INSERT INTO depots (name, city, address) VALUES
  ('NordicRent City',  'Stockholm', 'Sveavägen 10'),
  ('NordicRent Fjäll', 'Åre',       'Fjällvägen 5');
INSERT INTO categories (name, description) VALUES
  ('Tält',        'Tält för 2–6 personer'),
  ('Sovsäckar',   'Sovsäckar för olika säsonger'),
  ('Vandring',    'Ryggsäckar, stavar och skor');

INSERT INTO equipment (name, category_id, depot_id, daily_price, status) VALUES
  ('Tält 2p Tunnel',      1, 1, 150.00, 'available'),
  ('Tält 4p Family',      1, 2, 220.00, 'available'),
  ('Sovsäck 3-säsong',    2, 1,  90.00, 'available'),
  ('Sovsäck vinter',      2, 2, 130.00, 'available'),
  ('Ryggsäck 40L',        3, 1,  70.00, 'available'),
  ('Ryggsäck 65L',        3, 2,  95.00, 'available'),
  ('Vandringsstavar',     3, 1,  40.00, 'available'),
  ('Vandringsskor 42',    3, 2, 110.00, 'available');

INSERT INTO customers (first_name, last_name, email, phone) VALUES
  ('Anna',   'Andersson', 'anna@example.com',   '070-1111111'),
  ('Björn',  'Berg',      'bjorn@example.com',  '070-2222222'),
  ('Cecilia','Carlsson',  'cecilia@example.com','070-3333333');

INSERT INTO bookings (customer_id, start_date, end_date, status) VALUES
  (1, '2026-06-01', '2026-06-05', 'confirmed'),
  (2, '2026-06-10', '2026-06-12', 'confirmed'),
  (3, '2026-07-01', '2026-07-08', 'pending');


INSERT INTO booking_lines (booking_id, equipment_id, quantity, line_price) VALUES
  (1, 1, 1, 600.00),   
  (1, 3, 1, 360.00),  
  (2, 5, 2, 280.00),   
  (3, 2, 1, 1540.00), 
  (3, 4, 1,  910.00),  
  (3, 8, 1,  770.00); 