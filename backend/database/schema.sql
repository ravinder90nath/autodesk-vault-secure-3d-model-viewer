-- ================================================================
-- Autodesk 3D Vault — MySQL Schema v2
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
  file_size   VARCHAR(50)  NOT NULL DEFAULT '0 KB',
  urn         VARCHAR(500) NULL COMMENT 'APS Model Derivative URN for cloud formats',
  author_id   INT          NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_category (category),
  KEY idx_author   (author_id),
  CONSTRAINT fk_models_user FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- SEED: correct bcrypt passwords (generated with 10 rounds)
-- admin → admin123 | viewer → viewer123
-- ================================================================
INSERT INTO users (username, password, name, role) VALUES
  ('admin',  '$2a$10$RHQkJZmnbWX/QHJS0NCAk.fwKv1LHG4hcPdzAucUNGaWnNtE19cIi', 'Alex Admin',  'admin'),
  ('viewer', '$2a$10$hMLeEtOviX.4sdMudZ34.OHylNs01x1QJY4r7Z/NIYFnw/yWjVoZm', 'Val Viewer', 'viewer')
ON DUPLICATE KEY UPDATE password=VALUES(password), name=VALUES(name), role=VALUES(role);
