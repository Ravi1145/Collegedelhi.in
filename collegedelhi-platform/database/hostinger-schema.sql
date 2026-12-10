-- CollegeDelhi schema for MySQL / MariaDB. Import this first.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS _migrations (name varchar(120) not null primary key, applied_at datetime(3) not null default current_timestamp(3)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 001_core.sql
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS admins (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  name VARCHAR(120) NOT NULL DEFAULT '',
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('super_admin','editor','counsellor') NOT NULL DEFAULT 'editor',
  token_version INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY admins_email_uq (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS colleges (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  name VARCHAR(255) NOT NULL,
  short_name VARCHAR(120) NOT NULL DEFAULT '',
  established INT NULL,
  type VARCHAR(80) NOT NULL DEFAULT '',
  stream VARCHAR(120) NOT NULL DEFAULT '',
  city VARCHAR(80) NOT NULL DEFAULT '',
  location VARCHAR(190) NOT NULL DEFAULT '',
  affiliation VARCHAR(255) NOT NULL DEFAULT '',
  campus_area VARCHAR(80) NOT NULL DEFAULT '',
  total_students INT NULL,
  faculty_count INT NULL,
  student_faculty_ratio VARCHAR(40) NOT NULL DEFAULT '',
  fees_min INT NULL,
  fees_max INT NULL,
  avg_placement DECIMAL(12,2) NULL,
  highest_pkg DECIMAL(12,2) NULL,
  rating DECIMAL(3,1) NOT NULL DEFAULT 0,
  review_count INT NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  logo_url VARCHAR(500) NOT NULL DEFAULT '',
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  about LONGTEXT NULL,
  naac_grade VARCHAR(20) NOT NULL DEFAULT '',
  nirf_rank INT NULL,
  placement_year VARCHAR(20) NOT NULL DEFAULT '',
  website VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(60) NOT NULL DEFAULT '',
  email VARCHAR(190) NOT NULL DEFAULT '',
  address VARCHAR(500) NOT NULL DEFAULT '',
  meta_title VARCHAR(255) NOT NULL DEFAULT '',
  meta_desc VARCHAR(500) NOT NULL DEFAULT '',
  highlights LONGTEXT NULL,
  quick_info LONGTEXT NULL,
  specializations LONGTEXT NULL,
  entrance_exams LONGTEXT NULL,
  top_recruiters LONGTEXT NULL,
  courses_fees LONGTEXT NULL,
  admission_process LONGTEXT NULL,
  placement_stats LONGTEXT NULL,
  placement_by_sector LONGTEXT NULL,
  cutoffs LONGTEXT NULL,
  rankings LONGTEXT NULL,
  scholarships LONGTEXT NULL,
  facilities LONGTEXT NULL,
  hostel_info LONGTEXT NULL,
  faqs LONGTEXT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  publish_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY colleges_slug_uq (slug),
  KEY colleges_status_idx (status, is_featured),
  KEY colleges_city_idx (city),
  KEY colleges_nirf_idx (nirf_rank)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS courses (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL DEFAULT '',
  short_name VARCHAR(120) NOT NULL DEFAULT '',
  level VARCHAR(80) NOT NULL DEFAULT '',
  stream VARCHAR(120) NOT NULL DEFAULT '',
  mode VARCHAR(60) NOT NULL DEFAULT '',
  duration VARCHAR(60) NOT NULL DEFAULT '',
  description LONGTEXT NULL,
  meta_title VARCHAR(255) NOT NULL DEFAULT '',
  meta_desc VARCHAR(500) NOT NULL DEFAULT '',
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  data LONGTEXT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  approval ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  publish_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY courses_slug_uq (slug),
  KEY courses_status_idx (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exams (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL DEFAULT '',
  short_name VARCHAR(120) NOT NULL DEFAULT '',
  type VARCHAR(80) NOT NULL DEFAULT '',
  category VARCHAR(120) NOT NULL DEFAULT '',
  conducted_by VARCHAR(255) NOT NULL DEFAULT '',
  official_website VARCHAR(255) NOT NULL DEFAULT '',
  description LONGTEXT NULL,
  exam_mode VARCHAR(60) NOT NULL DEFAULT '',
  duration VARCHAR(60) NOT NULL DEFAULT '',
  total_marks INT NULL,
  total_questions INT NULL,
  data LONGTEXT NULL,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  approval ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  publish_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY exams_slug_uq (slug),
  KEY exams_status_idx (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  title VARCHAR(255) NOT NULL,
  excerpt VARCHAR(1000) NOT NULL DEFAULT '',
  content LONGTEXT NULL,
  author VARCHAR(120) NOT NULL DEFAULT '',
  category VARCHAR(120) NOT NULL DEFAULT '',
  tags LONGTEXT NULL,
  read_time VARCHAR(40) NOT NULL DEFAULT '',
  cover_url VARCHAR(500) NOT NULL DEFAULT '',
  meta_title VARCHAR(255) NOT NULL DEFAULT '',
  meta_desc VARCHAR(500) NOT NULL DEFAULT '',
  seo_keywords LONGTEXT NULL,
  views INT NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  publish_at DATETIME(3) NULL,
  published_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY blogs_slug_uq (slug),
  KEY blogs_status_idx (status, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS slug_history (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  entity ENUM('college','course','exam','blog') NOT NULL,
  entity_id CHAR(36) NOT NULL,
  old_slug VARCHAR(190) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY slug_history_uq (entity, old_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS qna (
  id CHAR(36) NOT NULL PRIMARY KEY,
  question VARCHAR(1000) NOT NULL,
  answer LONGTEXT NULL,
  asked_by VARCHAR(120) NOT NULL DEFAULT '',
  asked_by_email VARCHAR(190) NOT NULL DEFAULT '',
  is_alumni TINYINT(1) NOT NULL DEFAULT 0,
  batch VARCHAR(40) NOT NULL DEFAULT '',
  verified TINYINT(1) NOT NULL DEFAULT 0,
  college_slug VARCHAR(190) NOT NULL DEFAULT '',
  college VARCHAR(255) NOT NULL DEFAULT '',
  stream VARCHAR(120) NOT NULL DEFAULT '',
  tags LONGTEXT NULL,
  helpful INT NOT NULL DEFAULT 0,
  answered_by VARCHAR(120) NOT NULL DEFAULT '',
  answered_at DATETIME(3) NULL,
  approval ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY qna_approval_idx (approval, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
  id CHAR(36) NOT NULL PRIMARY KEY,
  college_id CHAR(36) NULL,
  college_slug VARCHAR(190) NOT NULL DEFAULT '',
  college_name VARCHAR(255) NOT NULL DEFAULT '',
  user_name VARCHAR(120) NOT NULL DEFAULT '',
  user_email VARCHAR(190) NOT NULL DEFAULT '',
  rating TINYINT NOT NULL,
  title VARCHAR(255) NOT NULL DEFAULT '',
  comment LONGTEXT NULL,
  pros LONGTEXT NULL,
  cons LONGTEXT NULL,
  course VARCHAR(160) NOT NULL DEFAULT '',
  year VARCHAR(20) NOT NULL DEFAULT '',
  approval ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY reviews_college_idx (college_id, approval),
  KEY reviews_approval_idx (approval, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS alumni (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL DEFAULT '',
  college_id CHAR(36) NULL,
  college_name VARCHAR(255) NOT NULL DEFAULT '',
  graduation_year INT NULL,
  job_role VARCHAR(160) NOT NULL DEFAULT '',
  company VARCHAR(160) NOT NULL DEFAULT '',
  location VARCHAR(160) NOT NULL DEFAULT '',
  message LONGTEXT NULL,
  approval ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY alumni_approval_idx (approval, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leads (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(190) NOT NULL DEFAULT '',
  course VARCHAR(160) NOT NULL DEFAULT '',
  college VARCHAR(255) NOT NULL DEFAULT '',
  city VARCHAR(80) NOT NULL DEFAULT '',
  stream VARCHAR(80) NOT NULL DEFAULT '',
  exam_type VARCHAR(60) NOT NULL DEFAULT '',
  exam_score VARCHAR(60) NOT NULL DEFAULT '',
  source VARCHAR(80) NOT NULL DEFAULT 'website',
  page_url VARCHAR(500) NOT NULL DEFAULT '',
  utm_source VARCHAR(120) NOT NULL DEFAULT '',
  utm_medium VARCHAR(120) NOT NULL DEFAULT '',
  utm_campaign VARCHAR(160) NOT NULL DEFAULT '',
  message VARCHAR(2000) NOT NULL DEFAULT '',
  status ENUM('new','contacted','interested','applied','enrolled','lost') NOT NULL DEFAULT 'new',
  assigned_to CHAR(36) NULL,
  follow_up_at DATETIME(3) NULL,
  follow_up_sent TINYINT(1) NOT NULL DEFAULT 0,
  last_contacted_at DATETIME(3) NULL,
  notes LONGTEXT NULL,
  submissions INT NOT NULL DEFAULT 1,
  last_submitted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY leads_phone_uq (phone),
  KEY leads_status_idx (status, created_at),
  KEY leads_assigned_idx (assigned_to, status),
  KEY leads_followup_idx (follow_up_at),
  KEY leads_source_idx (source)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lead_events (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lead_id CHAR(36) NOT NULL,
  admin_id CHAR(36) NULL,
  kind VARCHAR(40) NOT NULL,
  text VARCHAR(1000) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY lead_events_lead_idx (lead_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_log (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  admin_id CHAR(36) NULL,
  action VARCHAR(40) NOT NULL,
  entity VARCHAR(60) NOT NULL,
  entity_id VARCHAR(64) NOT NULL DEFAULT '',
  detail VARCHAR(500) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY activity_created_idx (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seo_keywords (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  keyword VARCHAR(190) NOT NULL,
  cluster VARCHAR(120) NOT NULL DEFAULT '',
  intent ENUM('informational','commercial','transactional','navigational') NOT NULL DEFAULT 'informational',
  target_page VARCHAR(255) NOT NULL DEFAULT '',
  status ENUM('existing','to_build','built') NOT NULL DEFAULT 'existing',
  priority TINYINT NOT NULL DEFAULT 3,
  needs VARCHAR(500) NOT NULL DEFAULT '',
  monthly_searches INT NULL,
  current_position DECIMAL(6,2) NULL,
  clicks_28d INT NULL,
  impressions_28d INT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY seo_keywords_kw_uq (keyword),
  KEY seo_keywords_page_idx (target_page)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 002_cms.sql
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS site_settings (
  `key` VARCHAR(80) NOT NULL PRIMARY KEY,
  value LONGTEXT NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 0,
  updated_by CHAR(36) NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS media (
  id CHAR(36) NOT NULL PRIMARY KEY,
  url VARCHAR(500) NOT NULL,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL DEFAULT '',
  mime VARCHAR(80) NOT NULL DEFAULT '',
  size_bytes INT NOT NULL DEFAULT 0,
  alt VARCHAR(255) NOT NULL DEFAULT '',
  folder VARCHAR(60) NOT NULL DEFAULT 'general',
  uploaded_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY media_url_uq (url),
  KEY media_folder_idx (folder, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blocks (
  id CHAR(36) NOT NULL PRIMARY KEY,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(255) NOT NULL DEFAULT '',
  subtitle VARCHAR(500) NOT NULL DEFAULT '',
  body LONGTEXT NULL,
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  link_url VARCHAR(500) NOT NULL DEFAULT '',
  link_label VARCHAR(80) NOT NULL DEFAULT '',
  extra LONGTEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  starts_at DATETIME(3) NULL,
  ends_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY blocks_type_idx (type, status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS listing_pages (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(190) NOT NULL,
  title VARCHAR(255) NOT NULL,
  h1 VARCHAR(255) NOT NULL DEFAULT '',
  intro LONGTEXT NULL,
  body LONGTEXT NULL,
  filters LONGTEXT NULL,
  pinned_ids LONGTEXT NULL,
  sort_by VARCHAR(40) NOT NULL DEFAULT 'featured',
  max_items INT NOT NULL DEFAULT 30,
  faqs LONGTEXT NULL,
  meta_title VARCHAR(255) NOT NULL DEFAULT '',
  meta_desc VARCHAR(500) NOT NULL DEFAULT '',
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY listing_pages_slug_uq (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS redirects (
  id CHAR(36) NOT NULL PRIMARY KEY,
  from_path VARCHAR(400) NOT NULL,
  to_path VARCHAR(600) NOT NULL,
  code SMALLINT NOT NULL DEFAULT 301,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  hits INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY redirects_from_uq (from_path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS page_seo (
  id CHAR(36) NOT NULL PRIMARY KEY,
  path VARCHAR(300) NOT NULL,
  title VARCHAR(255) NOT NULL DEFAULT '',
  description VARCHAR(500) NOT NULL DEFAULT '',
  og_image VARCHAR(500) NOT NULL DEFAULT '',
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY page_seo_path_uq (path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS automations (
  id CHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  event VARCHAR(40) NOT NULL,
  conditions LONGTEXT NULL,
  action VARCHAR(40) NOT NULL,
  config LONGTEXT NULL,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  run_count INT NOT NULL DEFAULT 0,
  last_run_at DATETIME(3) NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY automations_event_idx (event, is_enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS automation_runs (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  automation_id CHAR(36) NULL,
  event VARCHAR(40) NOT NULL,
  entity_id VARCHAR(64) NOT NULL DEFAULT '',
  ok TINYINT(1) NOT NULL DEFAULT 1,
  message VARCHAR(500) NOT NULL DEFAULT '',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY automation_runs_idx (automation_id, created_at),
  KEY automation_runs_created_idx (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO _migrations(name) VALUES ('001_core.sql'),('002_cms.sql');
