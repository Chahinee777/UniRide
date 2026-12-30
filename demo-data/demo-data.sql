-- UniRide demo data (made-up people, phones and plates).
-- Load it with load-demo-data.cmd, once the services have started (they create the tables).
--
-- Safe to run again: nothing is deleted. Only missing demo users and rides are added, and
-- bookings, payments, reviews... are added only together with a ride added by the same run.
-- Demo rides that are still OPEN but already in the past are moved to the coming days.
--
-- "available_seats" is the capacity of the ride: booking-service subtracts the bookings.

SET NAMES utf8mb4;
SET SESSION sql_mode = 'STRICT_TRANS_TABLES';
USE uniride_user;   -- only for the temporary tables below
START TRANSACTION;

-- ---------------------------------------------------------------- users (MS1)
-- admin@uniride.tn and chahine@uniride.tn are the emails of the two Keycloak accounts:
-- the front-end finds "my" profile with the email.
CREATE TEMPORARY TABLE demo_users (
  email VARCHAR(255) PRIMARY KEY, first_name VARCHAR(255), last_name VARCHAR(255),
  phone VARCHAR(255), university VARCHAR(255), role VARCHAR(20), days_ago INT
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO demo_users VALUES
  ('admin@uniride.tn',              'Admin',   'UniRide',   '+216 20 000 001', 'ESPRIT',         'ADMIN',   60),
  ('chahine@uniride.tn',            'Chahine', 'User',      '+216 20 000 002', 'ESPRIT',         'STUDENT', 58),
  ('sami.trabelsi@demo.uniride.tn', 'Sami',    'Trabelsi',  '+216 20 000 003', 'ESPRIT',         'DRIVER',  50),
  ('ines.gharbi@demo.uniride.tn',   'Ines',    'Gharbi',    '+216 20 000 004', 'INSAT',          'DRIVER',  48),
  ('walid.jaziri@demo.uniride.tn',  'Walid',   'Jaziri',    '+216 20 000 005', 'ENIT',           'DRIVER',  45),
  ('mariem.ayari@demo.uniride.tn',  'Mariem',  'Ayari',     '+216 20 000 006', 'SUP''COM',       'DRIVER',  44),
  ('youssef.khelifi@demo.uniride.tn','Youssef','Khelifi',   '+216 20 000 007', 'IHEC Carthage',  'DRIVER',  40),
  ('amine.bouaziz@demo.uniride.tn', 'Amine',   'Bouaziz',   '+216 20 000 008', 'ESPRIT',         'STUDENT', 39),
  ('nour.hamdi@demo.uniride.tn',    'Nour',    'Hamdi',     '+216 20 000 009', 'ESPRIT',         'STUDENT', 37),
  ('rania.mejri@demo.uniride.tn',   'Rania',   'Mejri',     '+216 20 000 010', 'INSAT',          'STUDENT', 35),
  ('oussama.cherif@demo.uniride.tn','Oussama', 'Cherif',    '+216 20 000 011', 'ENIT',           'STUDENT', 33),
  ('salma.zouari@demo.uniride.tn',  'Salma',   'Zouari',    '+216 20 000 012', 'SUP''COM',       'STUDENT', 30),
  ('hedi.mansouri@demo.uniride.tn', 'Hédi',    'Mansouri',  '+216 20 000 013', 'IHEC Carthage',  'STUDENT', 28),
  ('eya.belhadj@demo.uniride.tn',   'Eya',     'Belhadj',   '+216 20 000 014', 'ESPRIT',         'STUDENT', 25);

INSERT INTO uniride_user.users (created_at, email, first_name, last_name, phone, role, university)
SELECT NOW() - INTERVAL d.days_ago DAY, d.email, d.first_name, d.last_name, d.phone, d.role, d.university
FROM demo_users d
WHERE NOT EXISTS (SELECT 1 FROM uniride_user.users u WHERE u.email = d.email)
ORDER BY d.days_ago DESC;

-- ---------------------------------------------------------------- rides (MS2)
-- The plate identifies a demo ride (one plate per ride).
CREATE TEMPORARY TABLE demo_rides (
  code VARCHAR(10) PRIMARY KEY, driver VARCHAR(255), departure VARCHAR(255), destination VARCHAR(255),
  day_offset INT, at_time TIME, seats INT, price DECIMAL(38,2), model VARCHAR(255), plate VARCHAR(255),
  status VARCHAR(20), ride_id BIGINT, is_new BOOLEAN DEFAULT TRUE
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO demo_rides (code, driver, departure, destination, day_offset, at_time, seats, price, model, plate, status) VALUES
  ('DONE1', 'sami.trabelsi',   'Bizerte',        'ESPRIT, El Ghazala', -12, '06:45', 4,  7.00, 'Volkswagen Golf',  '900 TU 0001', 'COMPLETED'),
  ('DONE2', 'ines.gharbi',     'La Marsa',       'INSAT, Tunis',        -8, '07:30', 3,  4.00, 'Kia Picanto',      '900 TU 0002', 'COMPLETED'),
  ('DONE3', 'walid.jaziri',    'Tunis',          'Sousse',              -4, '16:00', 4, 12.00, 'Peugeot 208',      '900 TU 0003', 'COMPLETED'),
  ('CANC1', 'mariem.ayari',    'Tunis',          'Sfax',                -2, '14:00', 3, 20.00, 'Renault Clio',     '900 TU 0004', 'CANCELLED'),
  ('FULL1', 'youssef.khelifi', 'Nabeul',         'IHEC Carthage',        3, '06:30', 3,  9.00, 'Hyundai i20',      '900 TU 0005', 'FULL'),
  ('OPEN1', 'sami.trabelsi',   'Bizerte',        'ESPRIT, El Ghazala',   5, '06:45', 4,  7.00, 'Volkswagen Golf',  '900 TU 0006', 'OPEN'),
  ('OPEN2', 'ines.gharbi',     'La Marsa',       'INSAT, Tunis',         6, '07:30', 3,  4.00, 'Kia Picanto',      '900 TU 0007', 'OPEN'),
  ('OPEN3', 'walid.jaziri',    'Tunis',          'Sousse',               8, '16:00', 4, 12.00, 'Peugeot 208',      '900 TU 0008', 'OPEN'),
  ('OPEN4', 'mariem.ayari',    'Ben Arous',      'SUP''COM, El Ghazala', 9, '07:15', 3,  5.00, 'Renault Clio',     '900 TU 0009', 'OPEN'),
  ('OPEN5', 'youssef.khelifi', 'Hammamet',       'Tunis',               11, '08:00', 4, 10.00, 'Hyundai i20',      '900 TU 0010', 'OPEN'),
  ('OPEN6', 'sami.trabelsi',   'ESPRIT, El Ghazala', 'Bizerte',         14, '17:30', 4,  7.00, 'Volkswagen Golf',  '900 TU 0011', 'OPEN'),
  ('OPEN7', 'mariem.ayari',    'Tunis',          'Sfax',                20, '14:00', 3, 20.00, 'Renault Clio',     '900 TU 0012', 'OPEN');

UPDATE demo_rides SET driver = CONCAT(driver, '@demo.uniride.tn');
UPDATE demo_rides d JOIN uniride_ride.rides r ON r.vehicle_plate = d.plate SET d.is_new = FALSE;

INSERT INTO uniride_ride.rides (available_seats, departure, departure_time, destination, driver_id, price_per_seat, status, vehicle_model, vehicle_plate)
SELECT d.seats, d.departure, TIMESTAMP(CURDATE() + INTERVAL d.day_offset DAY, d.at_time), d.destination, u.id, d.price, d.status, d.model, d.plate
FROM demo_rides d JOIN uniride_user.users u ON u.email = d.driver
WHERE d.is_new
ORDER BY d.day_offset;

-- Run again weeks later: the open rides are in the future once more.
UPDATE uniride_ride.rides r JOIN demo_rides d ON r.vehicle_plate = d.plate
SET r.departure_time = TIMESTAMP(CURDATE() + INTERVAL d.day_offset DAY, d.at_time)
WHERE NOT d.is_new AND d.status IN ('OPEN', 'FULL') AND r.status IN ('OPEN', 'FULL') AND r.departure_time < NOW();

UPDATE demo_rides d JOIN uniride_ride.rides r ON r.vehicle_plate = d.plate SET d.ride_id = r.id;
DELETE FROM demo_rides WHERE NOT is_new;   -- from here on: only the rides added by this run

-- ------------------------------------------------- bookings (MS3) + payments (MS4)
CREATE TEMPORARY TABLE demo_bookings (
  n INT PRIMARY KEY, code VARCHAR(10), passenger VARCHAR(255), seats INT, status VARCHAR(20), days_ago INT,
  pay_method VARCHAR(20), pay_status VARCHAR(20), ref VARCHAR(255)
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO demo_bookings VALUES
  ( 1, 'DONE1', 'amine.bouaziz',  1, 'CONFIRMED', 14, 'CASH',   'PAID',     NULL),
  ( 2, 'DONE1', 'nour.hamdi',     2, 'CONFIRMED', 13, 'CARD',   'PAID',     'DEMO-0002'),
  ( 3, 'DONE2', 'rania.mejri',    1, 'CONFIRMED', 10, 'WALLET', 'PAID',     'DEMO-0003'),
  ( 4, 'DONE2', 'hedi.mansouri',  1, 'CANCELLED',  9, 'CARD',   'REFUNDED', 'DEMO-0004'),
  ( 5, 'DONE3', 'oussama.cherif', 1, 'CONFIRMED',  6, 'CARD',   'PAID',     'DEMO-0005'),
  ( 6, 'DONE3', 'salma.zouari',   2, 'CONFIRMED',  5, 'CASH',   'PAID',     NULL),
  ( 7, 'CANC1', 'eya.belhadj',    1, 'CANCELLED',  5, 'CARD',   'REFUNDED', 'DEMO-0007'),
  ( 8, 'FULL1', 'hedi.mansouri',  1, 'CONFIRMED',  3, 'CARD',   'PAID',     'DEMO-0008'),
  ( 9, 'FULL1', 'salma.zouari',   2, 'CONFIRMED',  2, 'WALLET', 'PAID',     'DEMO-0009'),
  (10, 'OPEN1', 'amine.bouaziz',  1, 'CONFIRMED',  2, 'CARD',   'PAID',     'DEMO-0010'),
  (11, 'OPEN1', 'eya.belhadj',    1, 'PENDING',    1, 'CASH',   'PENDING',  NULL),
  (12, 'OPEN2', 'rania.mejri',    1, 'CONFIRMED',  1, 'CARD',   'PAID',     'DEMO-0012'),
  (13, 'OPEN3', 'oussama.cherif', 2, 'PENDING',    1, 'CARD',   'FAILED',   'DEMO-0013'),
  (14, 'OPEN5', 'nour.hamdi',     1, 'CONFIRMED',  1, 'CASH',   'PENDING',  NULL);

UPDATE demo_bookings SET passenger = CONCAT(passenger, '@demo.uniride.tn');

INSERT INTO uniride_booking.bookings (created_at, passenger_id, ride_id, seats, status)
SELECT NOW() - INTERVAL b.days_ago DAY, u.id, d.ride_id, b.seats, b.status
FROM demo_bookings b JOIN demo_rides d ON d.code = b.code JOIN uniride_user.users u ON u.email = b.passenger
ORDER BY b.n;

INSERT INTO uniride_payment.payments (amount, booking_id, created_at, method, status, transaction_ref, user_id)
SELECT b.seats * d.price, k.id, k.created_at, b.pay_method, b.pay_status, b.ref, u.id
FROM demo_bookings b JOIN demo_rides d ON d.code = b.code JOIN uniride_user.users u ON u.email = b.passenger
JOIN uniride_booking.bookings k ON k.ride_id = d.ride_id AND k.passenger_id = u.id
ORDER BY b.n;

-- ---------------------------------------------------------------- reviews (MS6)
CREATE TEMPORARY TABLE demo_reviews (
  n INT PRIMARY KEY, code VARCHAR(10), reviewer VARCHAR(255), rating INT, comment VARCHAR(1000), days_ago INT
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO demo_reviews VALUES
  (1, 'DONE1', 'amine.bouaziz@demo.uniride.tn',  5, 'Très ponctuel, conduite agréable.', 11),
  (2, 'DONE1', 'nour.hamdi@demo.uniride.tn',     4, 'Bon trajet, voiture propre.', 11),
  (3, 'DONE2', 'rania.mejri@demo.uniride.tn',    5, 'Super trajet, je recommande !', 7),
  (4, 'DONE3', 'oussama.cherif@demo.uniride.tn', 3, 'Départ avec 15 minutes de retard.', 3);

INSERT INTO uniride_review.reviews (comment, created_at, driver_id, rating, reviewer_id, ride_id)
SELECT v.comment, NOW() - INTERVAL v.days_ago DAY, r.driver_id, v.rating, u.id, r.id
FROM demo_reviews v JOIN demo_rides d ON d.code = v.code JOIN uniride_ride.rides r ON r.id = d.ride_id
JOIN uniride_user.users u ON u.email = v.reviewer
ORDER BY v.n;

-- ---------------------------------------------------------------- complaints (MS7)
CREATE TEMPORARY TABLE demo_complaints (
  n INT PRIMARY KEY, code VARCHAR(10), author VARCHAR(255), subject VARCHAR(255), description VARCHAR(2000),
  status VARCHAR(20), response VARCHAR(2000), days_ago INT
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO demo_complaints VALUES
  (1, 'DONE3', 'oussama.cherif@demo.uniride.tn', 'Retard au départ', 'Le départ a eu lieu 15 minutes après l''heure prévue.', 'RESOLVED', 'Le conducteur a été prévenu. Merci pour votre retour.', 3),
  (2, 'CANC1', 'eya.belhadj@demo.uniride.tn', 'Trajet annulé au dernier moment', 'Le trajet vers Sfax a été annulé la veille du départ.', 'IN_PROGRESS', NULL, 2),
  (3, 'OPEN3', 'oussama.cherif@demo.uniride.tn', 'Paiement par carte refusé', 'Mon paiement par carte a échoué alors que ma carte est valide.', 'OPEN', NULL, 1);

INSERT INTO uniride_complaint.complaints (created_at, description, response, ride_id, status, subject, user_id)
SELECT NOW() - INTERVAL c.days_ago DAY, c.description, c.response, d.ride_id, c.status, c.subject, u.id
FROM demo_complaints c JOIN demo_rides d ON d.code = c.code JOIN uniride_user.users u ON u.email = c.author
ORDER BY c.n;

-- ------------------------------------------------------------- notifications (MS5)
-- Same texts as the ones the services send through RabbitMQ.
INSERT INTO uniride_notification.notifications (created_at, message, seen, title, type, user_id)
SELECT NOW() - INTERVAL 7 DAY, CONCAT('Votre trajet est disponible : ', r.departure, ' -> ', r.destination), b'1', 'Trajet publié', 'RIDE', r.driver_id
FROM demo_rides d JOIN uniride_ride.rides r ON r.id = d.ride_id
WHERE d.status = 'OPEN' ORDER BY r.id;

INSERT INTO uniride_notification.notifications (created_at, message, seen, title, type, user_id)
SELECT k.created_at, CONCAT(k.seats, ' place(s) sur votre trajet ', r.departure, ' -> ', r.destination, ' par le passager ', k.passenger_id), b'0', 'Nouvelle réservation', 'BOOKING', r.driver_id
FROM demo_rides d JOIN uniride_ride.rides r ON r.id = d.ride_id JOIN uniride_booking.bookings k ON k.ride_id = r.id
WHERE d.status = 'OPEN' ORDER BY k.id;

COMMIT;

SELECT 'users' AS records, COUNT(*) AS total FROM uniride_user.users
UNION ALL SELECT 'rides', COUNT(*) FROM uniride_ride.rides
UNION ALL SELECT 'bookings', COUNT(*) FROM uniride_booking.bookings
UNION ALL SELECT 'payments', COUNT(*) FROM uniride_payment.payments
UNION ALL SELECT 'reviews', COUNT(*) FROM uniride_review.reviews
UNION ALL SELECT 'complaints', COUNT(*) FROM uniride_complaint.complaints
UNION ALL SELECT 'notifications', COUNT(*) FROM uniride_notification.notifications;
