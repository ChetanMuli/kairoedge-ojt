-- ============================================================================
-- KAIROEDGE TECHNOLOGIES PVT. LTD. (PUNE) — OJT & INTERNSHIP PORTAL DATABASE
-- Dedicated MySQL Schema (`kairoedge_ojt`)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `kairoedge_ojt`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `kairoedge_ojt`;

CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(80) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL DEFAULT 'KairoEdge Admin',
  `email` VARCHAR(150) NULL,
  `role` ENUM('super_admin', 'coordinator') NOT NULL DEFAULT 'super_admin',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ojt_domains` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `title` VARCHAR(180) NOT NULL,
  `subtitle` VARCHAR(220) NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Full Stack',
  `short_desc` TEXT NOT NULL,
  `syllabus_json` JSON NOT NULL,
  `tools_json` JSON NOT NULL,
  `final_project` TEXT NOT NULL,
  `duration_hours` INT NOT NULL DEFAULT 120,
  `daily_hours` VARCHAR(50) NOT NULL DEFAULT '2 Hours Daily',
  `training_days` INT NOT NULL DEFAULT 60,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ojt_fee_plans` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(80) NOT NULL UNIQUE,
  `title` VARCHAR(120) NOT NULL,
  `badge_text` VARCHAR(60) NULL,
  `amount_inr` INT NOT NULL,
  `regular_amount_inr` INT NOT NULL DEFAULT 4000,
  `savings_text` VARCHAR(80) NOT NULL,
  `group_size` INT NOT NULL DEFAULT 1,
  `description` VARCHAR(255) NULL,
  `features_json` JSON NULL,
  `is_highlighted` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ojt_batches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `batch_code` VARCHAR(60) NOT NULL UNIQUE,
  `title` VARCHAR(150) NOT NULL,
  `mode` ENUM('Offline (Pune HQ)', 'Online Live', 'Hybrid (Pune + Online)') NOT NULL DEFAULT 'Hybrid (Pune + Online)',
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `timing` VARCHAR(80) NOT NULL DEFAULT '10:00 AM - 12:00 PM',
  `mentor_name` VARCHAR(120) NOT NULL DEFAULT 'KairoEdge Engineering Team',
  `max_seats` INT NOT NULL DEFAULT 30,
  `status` ENUM('upcoming', 'ongoing', 'completed') NOT NULL DEFAULT 'upcoming',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `colleges` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(220) NOT NULL,
  `code` VARCHAR(50) NULL,
  `district` VARCHAR(100) NOT NULL DEFAULT 'Pune',
  `city` VARCHAR(100) NOT NULL DEFAULT 'Pune',
  `tpo_name` VARCHAR(120) NULL,
  `tpo_phone` VARCHAR(30) NULL,
  `is_partner_mou` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ojt_registrations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reg_code` VARCHAR(40) NOT NULL UNIQUE,
  `full_name` VARCHAR(150) NOT NULL,
  `mobile` VARCHAR(20) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `whatsapp_same` TINYINT(1) NOT NULL DEFAULT 1,
  `domain_id` INT NULL,
  `domain_title` VARCHAR(180) NOT NULL,
  `college_id` INT NULL,
  `college_name` VARCHAR(220) NOT NULL DEFAULT '',
  `district` VARCHAR(100) NOT NULL DEFAULT 'Ahilyanagar',
  `degree` VARCHAR(120) NOT NULL DEFAULT '',
  `branch` VARCHAR(120) NOT NULL DEFAULT '',
  `academic_year` VARCHAR(60) NOT NULL DEFAULT '',
  `roll_or_prn` VARCHAR(80) NULL,
  `ojt_hours_required` VARCHAR(60) NOT NULL DEFAULT '120 Hours',
  `preferred_mode` VARCHAR(80) NOT NULL DEFAULT 'Ahilyanagar Branch',
  `fee_plan_id` INT NULL,
  `admission_tier` VARCHAR(100) NOT NULL DEFAULT 'Single Admission',
  `group_code` VARCHAR(60) NULL,
  `batch_id` INT NULL,
  `preferred_start` VARCHAR(80) NULL,
  `tpo_or_mentor_name` VARCHAR(120) NULL,
  `notes` TEXT NULL,
  `status` ENUM('pending', 'contacted', 'enrolled', 'active', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `payment_status` ENUM('unpaid', 'partial', 'paid') NOT NULL DEFAULT 'unpaid',
  `fee_payable` INT NOT NULL DEFAULT 3000,
  `fee_paid` INT NOT NULL DEFAULT 0,
  `admin_notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_reg_status` (`status`),
  INDEX `idx_reg_domain` (`domain_id`),
  INDEX `idx_reg_district` (`district`),
  CONSTRAINT `fk_reg_domain` FOREIGN KEY (`domain_id`) REFERENCES `ojt_domains` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reg_college` FOREIGN KEY (`college_id`) REFERENCES `colleges` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reg_plan` FOREIGN KEY (`fee_plan_id`) REFERENCES `ojt_fee_plans` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_reg_batch` FOREIGN KEY (`batch_id`) REFERENCES `ojt_batches` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `college_partnerships` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `inquiry_code` VARCHAR(40) NOT NULL UNIQUE,
  `college_name` VARCHAR(220) NOT NULL,
  `district` VARCHAR(100) NOT NULL DEFAULT 'Pune',
  `contact_person` VARCHAR(120) NOT NULL,
  `designation` VARCHAR(80) NOT NULL DEFAULT 'TPO / OJT Coordinator',
  `phone` VARCHAR(25) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `estimated_students` INT NOT NULL DEFAULT 25,
  `preferred_domains` VARCHAR(255) NULL,
  `preferred_mode` VARCHAR(80) NOT NULL DEFAULT 'Hybrid (Pune + Online)',
  `expected_start_date` VARCHAR(80) NULL,
  `message` TEXT NULL,
  `status` ENUM('new', 'in_discussion', 'mou_signed', 'archived') NOT NULL DEFAULT 'new',
  `admin_notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ojt_certificates` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `certificate_code` VARCHAR(60) NOT NULL UNIQUE,
  `registration_id` INT NULL,
  `student_name` VARCHAR(150) NOT NULL,
  `college_name` VARCHAR(220) NOT NULL,
  `domain_title` VARCHAR(180) NOT NULL,
  `batch_code` VARCHAR(60) NULL,
  `project_title` VARCHAR(220) NOT NULL,
  `duration_hours` INT NOT NULL DEFAULT 120,
  `mode` VARCHAR(60) NOT NULL DEFAULT 'Offline - Pune HQ',
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `issue_date` DATE NOT NULL,
  `performance_grade` VARCHAR(40) NOT NULL DEFAULT 'Excellent',
  `mentor_name` VARCHAR(120) NOT NULL DEFAULT 'KairoEdge Technical Mentor',
  `status` ENUM('valid', 'revoked') NOT NULL DEFAULT 'valid',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_cert_reg` FOREIGN KEY (`registration_id`) REFERENCES `ojt_registrations` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `setting_key` VARCHAR(80) PRIMARY KEY,
  `setting_value` TEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
