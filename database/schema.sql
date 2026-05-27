-- ============================================================
-- Student Platform Database Schema
-- MySQL 8.0+  |  UTF-8 Unicode
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_platform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_platform;

-- ─────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  avatar        VARCHAR(255)  DEFAULT NULL,
  role          ENUM('student','admin') DEFAULT 'student',
  streak        INT UNSIGNED  DEFAULT 0,
  last_study    DATE          DEFAULT NULL,
  last_login    DATETIME      DEFAULT NULL,
  is_active     TINYINT(1)    DEFAULT 1,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- NOTES
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(200) NOT NULL,
  content     LONGTEXT     DEFAULT NULL,
  category    VARCHAR(80)  DEFAULT 'General',
  tags        VARCHAR(255) DEFAULT NULL,
  color       VARCHAR(20)  DEFAULT '#6366f1',
  pinned      TINYINT(1)   DEFAULT 0,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- TASKS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  title        VARCHAR(200) NOT NULL,
  description  TEXT         DEFAULT NULL,
  status       ENUM('todo','in_progress','done') DEFAULT 'todo',
  priority     ENUM('low','medium','high','urgent') DEFAULT 'medium',
  category     VARCHAR(80)  DEFAULT 'General',
  due_date     DATE         DEFAULT NULL,
  due_time     TIME         DEFAULT NULL,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- SCHEDULES (timetable entries)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schedules (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  title        VARCHAR(200) NOT NULL,
  subject      VARCHAR(100) DEFAULT NULL,
  day_of_week  ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  location     VARCHAR(150) DEFAULT NULL,
  color        VARCHAR(20)  DEFAULT '#6366f1',
  recurring    TINYINT(1)   DEFAULT 1,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedules_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- RESOURCES (files / links)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS resources (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  title        VARCHAR(200) NOT NULL,
  description  TEXT         DEFAULT NULL,
  type         ENUM('pdf','link','video','image','doc','other') DEFAULT 'other',
  file_path    VARCHAR(500) DEFAULT NULL,
  file_name    VARCHAR(255) DEFAULT NULL,
  file_size    INT UNSIGNED DEFAULT NULL,
  url          VARCHAR(1000) DEFAULT NULL,
  category     VARCHAR(80)  DEFAULT 'General',
  subject      VARCHAR(100) DEFAULT NULL,
  downloads    INT UNSIGNED DEFAULT 0,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- STUDY SESSIONS  (Pomodoro logs)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS study_sessions (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  duration_min INT UNSIGNED NOT NULL DEFAULT 25,
  subject      VARCHAR(100) DEFAULT NULL,
  notes        TEXT         DEFAULT NULL,
  session_date DATE         NOT NULL,
  created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(200) NOT NULL,
  message     TEXT         DEFAULT NULL,
  type        ENUM('info','success','warning','error') DEFAULT 'info',
  is_read     TINYINT(1)   DEFAULT 0,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- INDEXES for performance
-- ─────────────────────────────────────────
CREATE INDEX idx_notes_user      ON notes(user_id);
CREATE INDEX idx_notes_category  ON notes(category);
CREATE INDEX idx_tasks_user      ON tasks(user_id);
CREATE INDEX idx_tasks_status    ON tasks(status);
CREATE INDEX idx_tasks_due       ON tasks(due_date);
CREATE INDEX idx_schedules_user  ON schedules(user_id);
CREATE INDEX idx_schedules_day   ON schedules(day_of_week);
CREATE INDEX idx_resources_user  ON resources(user_id);
CREATE INDEX idx_resources_type  ON resources(type);
CREATE INDEX idx_sessions_user   ON study_sessions(user_id);
CREATE INDEX idx_sessions_date   ON study_sessions(session_date);
CREATE INDEX idx_notif_user      ON notifications(user_id);
CREATE INDEX idx_notif_read      ON notifications(is_read);

-- ─────────────────────────────────────────
-- DEFAULT ADMIN ACCOUNT
-- password: Admin@123  (bcrypt hash, cost=10)
-- ─────────────────────────────────────────
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@studentplatform.com',
 '$2a$10$mwm4y4w1o21CMmzkQDogB.j/GSXu//WrHSiuDKD6KChB.mwiAeCzW',
 'admin');
