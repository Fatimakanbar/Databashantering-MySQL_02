USE nordicrent;

-- * TASK 1: JOIN with 3 tables (equipment, categories, depots)
-- ? Question: Show all equipment with its category name and the city of its depot.

SELECT e.name, c.name, d.city FROM equipment e JOIN categories c ON e.category_id = c.id JOIN depots d ON e.depot_id = d.id;



-- * TASK 1: Nested SELECT (subquery in WHERE)
-- ? Question: Which equipment belongs to the category "Tält"?

SELECT e.id, e.name, e.daily_price 
FROM equipment e
WHERE e.category_id = (
    SELECT id FROM categories WHERE name = 'Tält'
);



-- * TASK 3: Nested SELECT (subquery with an aggregate)
-- ? Question: Which customers have made more than 0 bookings? (Gets customers found in bookings)

SELECT id, first_name, last_name, email 
FROM customers
WHERE id IN (
    SELECT customer_id FROM bookings
);



-- * TASK 4: JOIN with 3 tables (equipment, categories, depots)
-- ? Question: Show all equipment with its category name and the depot it is at.

SELECT 
    e.id AS utrustning_id,
    e.name AS utrustning,
    c.name AS kategori,
    d.name AS depa,
    d.city AS stad
FROM equipment e
JOIN categories c ON e.category_id = c.id
JOIN depots d ON e.depot_id = d.id;



-- * TASK 5: JOIN with 3 tables (bookings, customers, booking_lines)
-- ? Question: Show all bookings, who booked, and how many lines (equipment items) each booking has.

SELECT 
    b.id AS boknings_id,
    CONCAT(c.first_name, ' ', c.last_name) AS kund,
    b.start_date AS startdatum,
    COUNT(bl.id) AS antal_rader
FROM bookings b
JOIN customers c ON b.customer_id = c.id
LEFT JOIN booking_lines bl ON b.id = bl.booking_id
GROUP BY b.id, c.first_name, c.last_name, b.start_date;



-- * TASK 6: GROUP BY (summary)
-- ? Question: How many equipment items are there per category? 
SELECT 
    c.name AS kategori,
    COUNT(e.id) AS antal_utrustningar
FROM categories c
LEFT JOIN equipment e ON c.id = e.category_id
GROUP BY c.id, c.name;