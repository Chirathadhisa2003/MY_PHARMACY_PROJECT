CREATE DATABASE IF NOT EXISTS medifind CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE medifind;

CREATE TABLE pharmacies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    owner VARCHAR(100),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    hours VARCHAR(50) NOT NULL,
    reg_no VARCHAR(50),
    pin_hash CHAR(64),
    status ENUM('pending','approved') NOT NULL DEFAULT 'pending'
);

CREATE TABLE medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    strength VARCHAR(30) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description VARCHAR(255)
);

CREATE TABLE inventory (
    medicine_id INT NOT NULL,
    pharmacy_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    qty INT NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (medicine_id, pharmacy_id),
    FOREIGN KEY (medicine_id) REFERENCES medicines(id),
    FOREIGN KEY (pharmacy_id) REFERENCES pharmacies(id)
);

CREATE TABLE reservations (
    code VARCHAR(12) PRIMARY KEY,
    medicine_id INT NOT NULL,
    pharmacy_id INT NOT NULL,
    qty INT NOT NULL,
    customer_name VARCHAR(60) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    created_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    status ENUM('active','collected','cancelled') NOT NULL DEFAULT 'active',
    FOREIGN KEY (medicine_id, pharmacy_id) REFERENCES inventory(medicine_id, pharmacy_id)
);

-- Sample data (PIN for every sample pharmacy is 1234)
INSERT INTO pharmacies (id,name,address,city,phone,email,hours,pin_hash,status) VALUES
(1,'Health Plus Pharmacy','123 Main Street','Colombo','0112345678','healthplus@example.com','8.00 AM - 9.00 PM',SHA2('1234',256),'approved'),
(2,'Care Pharmacy','456 Galle Road','Colombo','0113456789','care@example.com','8.00 AM - 10.00 PM',SHA2('1234',256),'approved'),
(3,'Royal Pharmacy','789 Negombo Road','Negombo','0314567890','royal@example.com','8.00 AM - 9.00 PM',SHA2('1234',256),'approved'),
(4,'Vavuniya City Pharmacy','12 Hospital Road','Vavuniya','0242223344','vavuniya@example.com','8.00 AM - 8.00 PM',SHA2('1234',256),'approved');

INSERT INTO medicines (id,name,strength,category,description) VALUES
(1,'Paracetamol','500 mg','Pain Relief','Used to relieve pain and reduce fever.'),
(2,'Amoxicillin','500 mg','Antibiotic','An antibiotic medicine. Use only as prescribed by a qualified healthcare professional.'),
(3,'Vitamin C','500 mg','Vitamin','Vitamin supplement.'),
(4,'Cetirizine','10 mg','Allergy','Used to relieve allergy symptoms.');

INSERT INTO inventory (medicine_id,pharmacy_id,price,qty,updated_at) VALUES
(1,1,50,120,UTC_TIMESTAMP()),(1,2,45,0,UTC_TIMESTAMP()),(1,3,55,80,UTC_TIMESTAMP()),(1,4,48,35,UTC_TIMESTAMP() - INTERVAL 30 HOUR),
(2,1,180,25,UTC_TIMESTAMP()),(2,2,170,40,UTC_TIMESTAMP()),(2,4,175,0,UTC_TIMESTAMP()),
(3,1,90,60,UTC_TIMESTAMP()),(3,3,85,30,UTC_TIMESTAMP()),(3,4,95,15,UTC_TIMESTAMP() - INTERVAL 26 HOUR),
(4,2,110,50,UTC_TIMESTAMP()),(4,3,105,0,UTC_TIMESTAMP()),(4,4,108,20,UTC_TIMESTAMP());
