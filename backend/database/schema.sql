-- ================================================================
-- Autodesk 3D Vault — MySQL Schema
-- Run: mysql -u root -p < database/schema.sql
-- ================================================================

CREATE DATABASE IF NOT EXISTS autodesk_vault
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE autodesk_vault;

-- ── Users ──
CREATE TABLE IF NOT EXISTS users (
  id         INT          NOT NULL AUTO_INCREMENT,
  username   VARCHAR(80)  NOT NULL,
  password   VARCHAR(255) NOT NULL,
  name       VARCHAR(120) NOT NULL,
  role       ENUM('admin','viewer') NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── 3D Models ──
CREATE TABLE IF NOT EXISTS models (
  id          INT          NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  category    VARCHAR(100) NOT NULL,
  file_name   VARCHAR(255) NOT NULL,
  file_path   VARCHAR(500) NOT NULL,
  file_format VARCHAR(20)  NOT NULL,
  file_size   VARCHAR(50)  NOT NULL DEFAULT '—',
  author_id   INT          NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_category (category),
  KEY idx_author   (author_id),
  CONSTRAINT fk_models_user FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- SEED DATA
-- Passwords: admin → "admin123",  viewer → "viewer123"
-- (bcrypt hash rounds=10, generated offline)
-- ================================================================
INSERT INTO users (username, password, name, role) VALUES
  ('admin',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alex Admin',  'admin'),
  ('viewer', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Val Viewer', 'viewer')
ON DUPLICATE KEY UPDATE id=id;

-- NOTE: The bcrypt hash above is the Laravel default test hash for "password".
-- After running the schema, run the seed script to set correct passwords:
--   node database/seed.js
