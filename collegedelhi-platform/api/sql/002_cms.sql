-- CMS, media, redirects, listing pages and automation tables.
SET NAMES utf8mb4;

-- Settings edited from the admin (phone, WhatsApp, banners text, tracking ids, notification emails...).
-- is_public = 1 means the public website may read it; secrets never go here (they live in the API .env).
CREATE TABLE IF NOT EXISTS site_settings (
  `key` VARCHAR(80) NOT NULL PRIMARY KEY,
  value LONGTEXT NULL,
  is_public TINYINT(1) NOT NULL DEFAULT 0,
  updated_by CHAR(36) NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Uploaded images (media library)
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

-- Homepage and site sections: hero slides, banners, testimonials, announcements, videos, FAQs, partner logos...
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

-- Landing / listing pages the admin can create ("Best MBA colleges in Gurugram" ...).
-- filters picks colleges automatically; pinned_ids puts chosen colleges first.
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

-- URL redirects managed from the admin (old URL -> new URL)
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

-- Per-page SEO overrides for pages that are not colleges/courses/exams/blogs (e.g. "/", "/about")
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

-- Automation rules: "when X happens, if conditions match, do Y".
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
