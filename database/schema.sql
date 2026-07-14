-- ============================================================
--  CareerBash — MySQL schema
--  Run:  mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS careerbash
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE careerbash;

-- ── Users ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,          -- bcrypt hash, never plain text
  career_goal   VARCHAR(60)   DEFAULT NULL,      -- e.g. 'ai-engineer'
  github_url    VARCHAR(255)  DEFAULT NULL,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Uploaded files (resume / certificates) ──────────────────
CREATE TABLE IF NOT EXISTS uploads (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  file_type   ENUM('resume','certificate') NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,             -- randomized filename on disk
  size_kb     INT NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── User projects ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  title       VARCHAR(150) NOT NULL,
  description TEXT,
  tech_stack  VARCHAR(255),
  link        VARCHAR(255),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Detected skills (from resume + GitHub analysis) ─────────
CREATE TABLE IF NOT EXISTS user_skills (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  user_id   INT NOT NULL,
  skill     VARCHAR(80) NOT NULL,
  source    ENUM('resume','github','manual') NOT NULL DEFAULT 'resume',
  UNIQUE KEY uniq_user_skill (user_id, skill),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Activity feed (drives "Recent activity" on dashboard) ───
CREATE TABLE IF NOT EXISTS activities (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  action     VARCHAR(255) NOT NULL,
  icon       VARCHAR(10) DEFAULT '⚡',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Mock interview attempts ──────────────────────────────────
CREATE TABLE IF NOT EXISTS interview_sessions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  career      VARCHAR(60) NOT NULL,
  score       INT DEFAULT 0,           -- self-rated / auto score out of 100
  total_q     INT DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
