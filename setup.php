<?php
// DB setup
$host = 'localhost';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $pdo->exec("CREATE DATABASE IF NOT EXISTS carenest");
    $pdo->exec("USE carenest");

    // Families
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS families (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // Users
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        family_id INT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('Admin', 'Contributor', 'Viewer') DEFAULT 'Admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE
    )");

    // Loved Ones
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS loved_ones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        family_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        relationship VARCHAR(50) DEFAULT NULL,
        photo VARCHAR(255) DEFAULT NULL,
        dob DATE DEFAULT NULL,
        address TEXT DEFAULT NULL,
        gp_details TEXT DEFAULT NULL,
        medicare_number VARCHAR(100) DEFAULT NULL,
        insurance TEXT DEFAULT NULL,
        conditions TEXT DEFAULT NULL,
        allergies TEXT DEFAULT NULL,
        medications TEXT DEFAULT NULL,
        notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE
    )");

    // Updates
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS updates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        loved_one_id INT NOT NULL,
        user_id INT NOT NULL,
        wellbeing ENUM('Good', 'Okay', 'Concern') NOT NULL,
        carer_visit BOOLEAN DEFAULT FALSE,
        meal_eaten BOOLEAN DEFAULT FALSE,
        medication_taken BOOLEAN DEFAULT FALSE,
        notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (loved_one_id) REFERENCES loved_ones(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )");

    // Activity Logs
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        loved_one_id INT NOT NULL,
        user_id INT NOT NULL,
        action_type VARCHAR(100) NOT NULL,
        action_detail TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (loved_one_id) REFERENCES loved_ones(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )");

    try {
        $pdo->exec("ALTER TABLE loved_ones ADD COLUMN relationship VARCHAR(50) DEFAULT NULL AFTER name");
    } catch (PDOException $e) {
        // Ignore if column already exists
    }

    echo "<h3>CareNest database setup successfully!</h3> Tables created.";
} catch (PDOException $e) {
    echo "DB Error: " . $e->getMessage();
}
