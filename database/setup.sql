-- ! primary key
-- ? foreign key
-- * unique fields, suitable data types and reasonable rules for deletion

-- explain at least one normalization choice of your own
-- the connection between backend and frontend


DROP DATABASE IF EXISTS nordicrent;
CREATE DATABASE nordicrent
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
  
USE nordicrent;

-- * CUSTOMERS 
CREATE TABLE customers (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name   VARCHAR(50)  NOT NULL,
  last_name    VARCHAR(50)  NOT NULL,
  email        VARCHAR(120) NOT NULL UNIQUE,
  phone        VARCHAR(30),
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- * DEPOTS 
CREATE TABLE depots (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(80)  NOT NULL,
  city         VARCHAR(80)  NOT NULL,
  address      VARCHAR(150) NOT NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ? CATEGORIES 
CREATE TABLE categories (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(60)  NOT NULL UNIQUE,
  description  VARCHAR(255)
) ENGINE=InnoDB;

-- ? EQUIPMENT 
CREATE TABLE equipment (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  category_id  INT UNSIGNED NOT NULL,
  depot_id     INT UNSIGNED NOT NULL,
  daily_price  DECIMAL(10,2) NOT NULL CHECK (daily_price >= 0),
  status       ENUM('available','rented','maintenance','retired')
              NOT NULL DEFAULT 'available',
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_equipment_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_equipment_depot
    FOREIGN KEY (depot_id) REFERENCES depots(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ? BOOKINGS 
CREATE TABLE bookings (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id  INT UNSIGNED NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  status       ENUM('pending','confirmed','cancelled','completed')
              NOT NULL DEFAULT 'pending',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_booking_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB;

-- ? BOOKING LINES 
CREATE TABLE booking_lines (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id    INT UNSIGNED NOT NULL,
  equipment_id  INT UNSIGNED NOT NULL,
  quantity      INT UNSIGNED NOT NULL DEFAULT 1 CHECK (quantity > 0),
  line_price    DECIMAL(10,2) NOT NULL CHECK (line_price >= 0),
  CONSTRAINT fk_lines_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_lines_equipment
    FOREIGN KEY (equipment_id) REFERENCES equipment(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ! APP user
CREATE USER IF NOT EXISTS 'nordicrent_app'@'localhost'
  IDENTIFIED BY 'ChangeMe_AppPw1!';
GRANT SELECT, INSERT, UPDATE, DELETE
  ON nordicrent.* TO 'nordicrent_app'@'localhost';
FLUSH PRIVILEGES;