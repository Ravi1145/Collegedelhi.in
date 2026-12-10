# 02 — Database Schema

Move from TS data files → Postgres (Supabase/Neon fit the Next.js 16 stack; ISR revalidates on write). TS files remain fine as the build-time cache, generated from the DB.

```sql
-- Core entities -------------------------------------------------------------
CREATE TABLE cities (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,            -- 'noida', 'greater-noida'
  name text NOT NULL,
  state text NOT NULL,                  -- Delhi / UP / Haryana / Rajasthan
  ncr_zone text,                        -- 'core-delhi','west-up','haryana','rajasthan'
  intro_md text, lat numeric, lng numeric,
  meta_title text, meta_description text
);

CREATE TABLE universities (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL, name text NOT NULL,
  type text CHECK (type IN ('central','state','deemed','private','autonomous')),
  city_id int REFERENCES cities(id),
  naac_grade text, nirf_rank int, established int, website text, about_md text
);

CREATE TABLE colleges (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL, name text NOT NULL,
  short_name text,                      -- 'DTU'
  university_id int REFERENCES universities(id),
  city_id int NOT NULL REFERENCES cities(id),
  locality text,                        -- 'Rohini', 'Sector 62'
  type text CHECK (type IN ('government','private','deemed','autonomous')),
  gender text DEFAULT 'co-ed' CHECK (gender IN ('co-ed','women','men')),
  established int, campus_acres numeric,
  naac_grade text, nirf_rank int, nirf_category text, aicte_approved bool, ugc_recognized bool,
  address text, pincode text, lat numeric, lng numeric,
  nearest_metro text, metro_distance_km numeric,
  airport_distance_km numeric, railway_station text,
  website text, phone text, email text,
  hostel_boys bool, hostel_girls bool, hostel_fee_min int, hostel_fee_max int,
  about_md text, highlights jsonb,      -- [{label,value}]
  pros jsonb, cons jsonb,               -- editorial, sourced
  logo_url text, cover_url text,
  data_completeness int DEFAULT 0,      -- 0-100, drives indexability gates
  verified_at date,                     -- last human verification — shown on page
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);

CREATE TABLE courses (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL, name text NOT NULL,  -- 'MBA'
  level text CHECK (level IN ('ug','pg','diploma','doctorate','certificate')),
  stream text,                          -- engineering/management/medical/law/design/...
  duration_years numeric, about_md text
);

CREATE TABLE specializations (
  id serial PRIMARY KEY, course_id int REFERENCES courses(id),
  slug text NOT NULL, name text NOT NULL, UNIQUE (course_id, slug)
);

-- College ↔ course offering (the fact spine) ---------------------------------
CREATE TABLE programs (
  id serial PRIMARY KEY,
  college_id int NOT NULL REFERENCES colleges(id),
  course_id int NOT NULL REFERENCES courses(id),
  specialization_id int REFERENCES specializations(id),
  seats int, duration_years numeric, mode text DEFAULT 'full-time',  -- full-time/part-time/online/executive
  total_fee int, yearly_fee int, fee_source_url text,
  eligibility_md text,
  UNIQUE (college_id, course_id, specialization_id, mode)
);

CREATE TABLE exams (
  id serial PRIMARY KEY, slug text UNIQUE NOT NULL, name text NOT NULL,
  full_name text, level text, conducting_body text,
  application_start date, application_end date, exam_date date, result_date date,
  syllabus_md text, pattern_md text, official_url text
);

CREATE TABLE program_exams (          -- which exams a program accepts
  program_id int REFERENCES programs(id), exam_id int REFERENCES exams(id),
  PRIMARY KEY (program_id, exam_id)
);

-- Time-series facts (the moat: 5-year archives) -------------------------------
CREATE TABLE cutoffs (
  id serial PRIMARY KEY, program_id int REFERENCES programs(id),
  exam_id int REFERENCES exams(id), year int NOT NULL,
  round text, category text,           -- General/OBC/SC/ST/EWS
  quota text,                          -- Delhi/Outside-Delhi (critical for DTU/NSUT/IPU)
  opening_rank int, closing_rank int, percentile numeric, score numeric,
  source_url text NOT NULL
);

CREATE TABLE placements (
  id serial PRIMARY KEY, college_id int REFERENCES colleges(id),
  course_id int REFERENCES courses(id), year int NOT NULL,
  highest_package_lpa numeric, average_package_lpa numeric, median_package_lpa numeric,
  placement_pct numeric, students_placed int, recruiters jsonb,   -- ['TCS','Deloitte',...]
  source_url text NOT NULL,
  UNIQUE (college_id, course_id, year)
);

CREATE TABLE scholarships (
  id serial PRIMARY KEY, slug text UNIQUE, name text NOT NULL,
  provider text, college_id int REFERENCES colleges(id),  -- null = external/govt
  amount_desc text, eligibility_md text, deadline date, official_url text
);

-- Places near campus (local moat) ---------------------------------------------
CREATE TABLE nearby_places (
  id serial PRIMARY KEY, college_id int REFERENCES colleges(id),
  kind text CHECK (kind IN ('pg','hostel','restaurant','coaching','metro','bus','railway','hospital','library')),
  name text NOT NULL, distance_km numeric, price_range text, address text, lat numeric, lng numeric
);

-- UGC ---------------------------------------------------------------------------
CREATE TABLE reviews (
  id serial PRIMARY KEY, college_id int REFERENCES colleges(id),
  author_name text, author_role text,       -- 'BTech CSE, Batch of 2024'
  verified bool DEFAULT false,              -- email/ID verified — E-E-A-T signal
  rating_overall numeric CHECK (rating_overall BETWEEN 1 AND 5),
  rating_placements numeric, rating_faculty numeric, rating_infra numeric, rating_hostel numeric,
  title text, body text, pros text, cons text,
  status text DEFAULT 'pending',            -- pending/approved/rejected — human moderation
  created_at timestamptz DEFAULT now()
);

CREATE TABLE questions (
  id serial PRIMARY KEY, slug text UNIQUE, college_id int, course_id int, exam_id int,
  title text NOT NULL, body text, status text DEFAULT 'pending', created_at timestamptz DEFAULT now()
);
CREATE TABLE answers (
  id serial PRIMARY KEY, question_id int REFERENCES questions(id),
  body text, author_name text, is_expert bool DEFAULT false, status text DEFAULT 'pending'
);

-- SEO / programmatic control -----------------------------------------------------
CREATE TABLE seo_pages (
  id serial PRIMARY KEY,
  path text UNIQUE NOT NULL,               -- '/mba-colleges-noida/under-5-lakh'
  template text NOT NULL,                  -- 'listing','comparison','ranking'
  course_id int, city_id int, facet jsonb, -- {fee_max:500000} / {exam:'cat'} / {hostel:true}
  result_count int,                        -- recomputed nightly
  is_indexable bool DEFAULT false,         -- gate: result_count>=3 AND avg completeness>=60
  title_override text, intro_md text,      -- human-written intro for priority pages
  priority int DEFAULT 3, last_reviewed date
);

CREATE TABLE articles (
  id serial PRIMARY KEY, slug text UNIQUE, kind text,  -- blog/news/career-guide
  title text, body_md text, author_id int, reviewed_by int,
  published_at timestamptz, updated_at timestamptz
);
CREATE TABLE authors (
  id serial PRIMARY KEY, slug text UNIQUE, name text, bio_md text,
  credentials text, linkedin_url text, photo_url text   -- E-E-A-T: real people
);
```

**Rules that matter for SEO:**
- Every fact row carries `source_url` — renders as citation on page (GEO + E-E-A-T).
- `data_completeness` + `result_count` drive the **indexability gate** — thin pages never enter the sitemap.
- `verified_at` renders as "Data verified: <date>" — freshness signal competitors show and users trust.
- Nightly job recomputes `seo_pages.result_count`/`is_indexable` and regenerates sitemaps.
