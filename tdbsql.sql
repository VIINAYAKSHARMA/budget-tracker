CREATE DATABASE buget_tracker;
USE buget_tracker;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    type VARCHAR(20),
    category VARCHAR(100),
    amount DECIMAL(10, 2),
    description TEXT,
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);