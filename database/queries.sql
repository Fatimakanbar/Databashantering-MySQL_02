USE nordicrent;

-- *UPPGIFT 1: JOIN med 3 tabeller (equipment, categories, depots)
--? Fråga: Visa all utrustning med kategori-namn och vilken stad depån ligger i.

SELECT e.name, c.name, d.city FROM equipment e JOIN categories c ON e.category_id = c.id JOIN depots d ON e.depot_id = d.id;



--* UPPGIFT 1: Nästlad SELECT (Subquery i WHERE)
--? Fråga: Vilka utrustningar tillhör kategorin "Tält"?

SELECT e.id, e.name, e.daily_price 
FROM equipment e
WHERE e.category_id = (
    SELECT id FROM categories WHERE name = 'Tält'
);



-- *UPPGIFT 3: Nästlad SELECT (Subquery med aggregat)
--? Fråga: Vilka kunder har gjort fler än 0 bokningar? (Hämtar kunder som finns i bookings)

SELECT id, first_name, last_name, email 
FROM customers
WHERE id IN (
    SELECT customer_id FROM bookings
);



-- *UPPGIFT 4: JOIN med 3 tabeller (equipment, categories, depots)
--? Fråga: Visa all utrustning med dess kategori-namn och vilken depå den finns på.

SELECT 
    e.id AS utrustning_id,
    e.name AS utrustning,
    c.name AS kategori,
    d.name AS depa,
    d.city AS stad
FROM equipment e
JOIN categories c ON e.category_id = c.id
JOIN depots d ON e.depot_id = d.id;



--* UPPGIFT 5: JOIN med 3 tabeller (bookings, customers, booking_lines)
--? Fråga: Visa alla bokningar, vem som bokat och hur många rader (utrustningar) bokningen innehåller.

SELECT 
    b.id AS boknings_id,
    CONCAT(c.first_name, ' ', c.last_name) AS kund,
    b.start_date AS startdatum,
    COUNT(bl.id) AS antal_rader
FROM bookings b
JOIN customers c ON b.customer_id = c.id
LEFT JOIN booking_lines bl ON b.id = bl.booking_id
GROUP BY b.id, c.first_name, c.last_name, b.start_date;



-- *UPPGIFT 6: GROUP BY (Sammanställning)
-- ?Fråga: Hur många utrustningar finns det per kategori? 
SELECT 
    c.name AS kategori,
    COUNT(e.id) AS antal_utrustningar
FROM categories c
LEFT JOIN equipment e ON c.id = e.category_id
GROUP BY c.id, c.name;