-- ============================================================================
-- Smart Online Campus Safety and Prevention Management System
-- Phase 2: MySQL 8 Database Schema (campus_safety_db)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS campus_safety_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE campus_safety_db;

-- ----------------------------------------------------------------------------
-- 1. departments
-- Stores campus departments/committees that handle safety incidents.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. users
-- Stores Students, Staff/Faculty, and Administrators.
-- Passwords are stored exclusively as BCrypt hashes in password_hash.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'STAFF', 'ADMIN') NOT NULL,
    course VARCHAR(100) NULL,
    department_id BIGINT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT fk_users_department
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    INDEX idx_users_role (role),
    INDEX idx_users_enabled (enabled),
    INDEX idx_users_department (department_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. reports
-- Stores campus safety incident reports.
-- reporter_id is always retained internally so students can track My Reports,
-- while is_anonymous = TRUE instructs the backend to mask reporter identity
-- from Staff and Admin responses.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_code VARCHAR(30) NOT NULL,
    title VARCHAR(150) NOT NULL,
    category ENUM(
        'RAGGING',
        'HARASSMENT',
        'BULLYING',
        'SECURITY_ISSUE',
        'DRUGS_AND_ALCOHOL',
        'EMERGENCY',
        'INFRASTRUCTURE_PROBLEM',
        'OTHER'
    ) NOT NULL,
    incident_date DATE NOT NULL,
    incident_time TIME NOT NULL,
    location VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    evidence_file_name VARCHAR(255) NULL,
    evidence_file_path VARCHAR(500) NULL,
    evidence_content_type VARCHAR(100) NULL,
    evidence_file_size BIGINT NULL,
    status ENUM(
        'SUBMITTED',
        'UNDER_REVIEW',
        'INVESTIGATION_IN_PROGRESS',
        'ACTION_TAKEN',
        'RESOLVED',
        'REJECTED'
    ) NOT NULL DEFAULT 'SUBMITTED',
    rejection_reason TEXT NULL,
    reporter_id BIGINT NOT NULL,
    assigned_staff_id BIGINT NULL,
    assigned_department_id BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_reports_code UNIQUE (report_code),
    CONSTRAINT fk_reports_reporter
        FOREIGN KEY (reporter_id) REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_reports_assigned_staff
        FOREIGN KEY (assigned_staff_id) REFERENCES users(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CONSTRAINT fk_reports_assigned_department
        FOREIGN KEY (assigned_department_id) REFERENCES departments(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    INDEX idx_reports_status (status),
    INDEX idx_reports_category (category),
    INDEX idx_reports_incident_date (incident_date),
    INDEX idx_reports_reporter (reporter_id),
    INDEX idx_reports_assigned_staff (assigned_staff_id),
    INDEX idx_reports_assigned_department (assigned_department_id),
    INDEX idx_reports_created_at (created_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. report_history
-- Audit trail of every status transition and investigation remark.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS report_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL,
    previous_status ENUM(
        'SUBMITTED',
        'UNDER_REVIEW',
        'INVESTIGATION_IN_PROGRESS',
        'ACTION_TAKEN',
        'RESOLVED',
        'REJECTED'
    ) NULL,
    new_status ENUM(
        'SUBMITTED',
        'UNDER_REVIEW',
        'INVESTIGATION_IN_PROGRESS',
        'ACTION_TAKEN',
        'RESOLVED',
        'REJECTED'
    ) NOT NULL,
    updated_by_id BIGINT NOT NULL,
    remarks TEXT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_report
        FOREIGN KEY (report_id) REFERENCES reports(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_history_updated_by
        FOREIGN KEY (updated_by_id) REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    INDEX idx_history_report (report_id),
    INDEX idx_history_updated_at (updated_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. announcements
-- Campus safety announcements published by Administrators.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    content TEXT NOT NULL,
    priority ENUM('NORMAL', 'URGENT') NOT NULL DEFAULT 'NORMAL',
    created_by_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_announcements_created_by
        FOREIGN KEY (created_by_id) REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    INDEX idx_announcements_priority (priority),
    INDEX idx_announcements_created_at (created_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. notifications
-- In-app notifications for Students, Staff, and Administrators.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(500) NOT NULL,
    type ENUM(
        'REPORT_SUBMITTED',
        'NEW_INCIDENT',
        'STATUS_UPDATED',
        'REPORT_ASSIGNED',
        'ANNOUNCEMENT'
    ) NOT NULL,
    reference_id BIGINT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_recipient
        FOREIGN KEY (recipient_id) REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    INDEX idx_notifications_recipient_read (recipient_id, is_read),
    INDEX idx_notifications_created_at (created_at)
) ENGINE=InnoDB;
