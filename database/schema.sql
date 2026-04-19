-- ════════════════════════════════════════════
--  Online Fraud Detection System — Database
--  Run this file once to set up all tables
-- ════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS fraud_detection_db;
USE fraud_detection_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    transaction_type ENUM('credit_card', 'debit_card', 'wire_transfer', 'upi', 'net_banking') NOT NULL,
    location VARCHAR(150) NOT NULL,
    description TEXT,
    risk_score INT DEFAULT 0,
    status ENUM('SAFE', 'SUSPICIOUS', 'FRAUD') DEFAULT 'SAFE',
    flags TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Reports table (saved fraud reports)
CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    transaction_id INT,
    report_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);

-- Sample seed data
INSERT IGNORE INTO users (name, email, password) VALUES
('Demo User', 'demo@example.com', '$2b$12$examplehashedpassword');

-- Indexes for performance
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at);
