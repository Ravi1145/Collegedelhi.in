# 02a - Content data models (Mongoose to PostgreSQL/Supabase)

Source (read-only): `college-pune-backend-main/src/models` (+ matching controllers, `services/guides.service.js`, `seeds/`, `TEST_COLLEGE*_MAX_DATA.json`).
Scope: 16 model files = **19 Mongoose models** (OnlineContent.js exports 5; GuidePageContent.js and GuidePageContentPages.js are the same schema bound to two clusters) = 18 logical entities / 19 physical Mongo collections.

Conventions used below
- "Collection" = default Mongoose pluralisation of the model name (verify with `db.getCollectionNames()` before migrating).
- All models use `{ timestamps: true }` (adds `createdAt`, `updatedAt`) unless noted. Every document has an `_id` ObjectId. Sub-documents declared with `{ _id:false }` have no id; **sub-documents declared inline (`[{ ... }]`) DO get an auto `_id`** (College.reviews, Accommodation.reviews, OnlineSettings.quick_chips/stats). `__v` is also present.
- Mongoose `strict` mode (default) silently drops fields not in the schema, on create AND on `findByIdAndUpdate`. So live data cannot contain unknown fields written through the API (but seeds/imports may have lost fields - see traps).
- Naming for SQL: `order` is a reserved word, so columns named `order` become `sort_order`. Mongo ObjectIds become `uuid` (new PK) plus a `legacy_mongo_id text unique` column kept for the migration only.
- Mongo sorts `null`/missing FIRST on ascending sort; Postgres sorts NULLS LAST on ASC. Where a sort field is nullable, add `NULLS FIRST` to preserve behaviour (matters for `OnlineUniversity.nirf_rank`).

Cross-cutting recommendations (apply to all tables)
- PK `id uuid default gen_random_uuid()`, `created_at/updated_at timestamptz not null default now()` with a `set_updated_at()` trigger (Mongoose `timestamps` bump `updatedAt` on every save/update).
- Enable `pg_trgm` and use GIN trigram indexes for every `$regex ... 'i'` search (name, title, city, area).
- Slugs: `text not null unique`, plus `CHECK (slug = lower(slug) AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')` on NEW rows only (existing College/Blog slugs may violate it - see College traps; normalise during migration and record old values in a slug-history table).
- Do NOT carry `*_base64` columns into Postgres rows. Move bytes to Supabase Storage, store the URL in `*_url`.
- Status/enum fields: use `text` + `CHECK (... IN (...))` rather than PG `enum` types (several enums here are inconsistent/overlapping and will change; ALTER TYPE is painful).
- RLS: public read policies must filter on publish flag (`status='published'`, `approval_status='approved'`, `is_active`), because the Express layer currently does this filtering in code.

---

## 1. College

- **Model file / collection**: `College.js` / `colleges`. Timestamps: yes.
- Slug hook: `pre('save')` - if `name && !slug` then `slug = name.toLowerCase().replace(/[^a-zA-Z0-9]/g,'-').replace(/-+/g,'-')`. **No trim of leading/trailing hyphen**, so `"ABC (Pune)"` becomes `abc-pune-`. Controller `createSlug` is identical (also no trim). On update, controller regenerates slug when `name` changes (`req.body.slug = createSlug(name)`) with **no old-slug history and no uniqueness pre-check** (relies on unique index error) - unlike Blog.
- No virtuals, no post hooks, no text index.

### 1.1 Scalar fields

| Path | Type | Req | Default | Constraints / notes |
|---|---|---|---|---|
| name | String | yes | - | **unique** |
| slug | String | yes | - | **unique** (also see hook) |
| short_name | String | no | - | |
| established | Number | no | - | year |
| type | String | no | - | free text: sample "Autonomous"; guide filter comments say Government/Private/Deemed (really an enum) |
| stream | String | no | - | free text (Engineering, MBA, Medical...). Filter + group-by field |
| city | String | no | - | free text. Filter + group-by + regex search |
| location | String | no | - | |
| affiliation | String | no | - | |
| campus_area | String | no | - | "85 acres" |
| total_students | Number | no | - | |
| faculty_count | Number | no | - | duplicates `faculty.length` |
| student_faculty_ratio | String | no | - | "15:1" |
| fees_min / fees_max | Number | no | - | INR; **not** derived from courses_fees |
| avg_placement | Number | no | - | INR |
| highest_pkg | Number | no | - | INR (name inconsistent with `placement_stats.highest_package`) |
| rating | Number | no | 4.0 | |
| review_count | Number | no | 0 | |
| avg_rating | Number | no | 0 | duplicate of rating |
| total_reviews | Number | no | 0 | duplicate of review_count |
| isFeatured | Boolean | no | false | |
| isRecommended | Boolean | no | false | used by tools, shown in random order |
| logo_base64, logo_filename, logo_url | String | no | - | logo_url preferred; base64 legacy |
| image_base64, image_filename, image_url | String | no | - | cover image; base64 legacy |
| brochure_url, apply_url | String | no | - | |
| sidebar_image_1, sidebar_image_2 | String | no | - | legacy single-image fallback |
| about | String | no | - | long text |
| history | String | no | - | long text |
| naac_grade | String | no | - | free text, kept for backward compat |
| nirf_rank | Number | no | - | |
| courses_count | Number | no | - | override; otherwise derived from courses_fees |
| hostel | Boolean | no | false | duplicates `hostel_info.available` |
| internship | String | no | - | narrative |
| placement_year | String | no | - | |
| median_placement | Number | no | - | |
| website, phone, email, address | String | no | - | |
| meta_title, meta_desc | String | no | - | |
| status | String | no | 'draft' | enum `draft, pending_approval, published, archived, rejected` |
| createdBy | ObjectId ref **Agent** | no | null | **polymorphic in practice**: controller stores admin id OR agent id here (admin id for admin creates) |
| createdByType | String | no | 'admin' | enum `admin, agent` |
| approvedBy | ObjectId ref Admin | no | - | |
| approvedAt, rejectedAt | Date | no | - | |
| rejectionReason | String | no | - | |

### 1.2 String arrays
`specializations`, `entrance_exams`, `entrance_exams_accepted`, `top_recruiters`, `courses`, `tags`, `seo_keywords` - all `[String]`. `entrance_exams` and `entrance_exams_accepted` hold identical data in the sample JSON (duplicate). `courses` (names) duplicates `courses_fees[].program`.

### 1.3 Embedded sub-document arrays (all `_id:false` unless noted)

| Array | Inner fields |
|---|---|
| highlights | title, value (String) |
| quick_info | label, value (String) |
| accreditations | body, grade, valid_till (all String; body like NAAC/NBA/AICTE/UGC/PCI/COA/BCI/NMC/INC; valid_till free text "2027", "Jun 2028") |
| sidebar_banners_1 / _2 / _3 | url, link (String; link optional). Three separate array fields, one per page slot |
| courses_fees | program, duration, eligibility, selection (String); total_fees, fees_per_year (Number); mode_of_study, exam, seat_breakup, course_level, type_of_university (String); median_salary (Number). Comments: mode = Full-time/Part-time/Online/Distance; course_level = UG/PG/Doctorate/Diploma/Certificate; seat_breakup free text "60 (CAP 45 / Institute 15)" |
| admission_process | step (Number), title, description |
| placement_stats | program (String); avg_package, median_package, highest_package, placed_percent, companies (Number) |
| placement_by_sector | sector (String), percentage (Number) |
| cutoffs | program, exam, year, general, obc, sc, st (all String, e.g. "99.2 percentile"); category, overall_percent, qa_percent, dilr_percent, varc_percent (String; CAT sectional) |
| rankings | agency, category, rank, grade, year (String; rank like "#42") |
| scholarships | name, eligibility, amount, provider (String; amount free text) |
| facilities | name, description, icon (String) |
| alumni | name, designation, batch, **image_base64** (String) |
| faculty | name, designation, department, qualification, specialization, experience, image (String) |
| gallery | image, caption (String); **type** enum `Campus, Hostel, Library, Sports & Gym, Mess, Classroom, Other` default `Other` |
| news | title, date (String), link, summary |
| faqs | question, answer |
| reviews (**inline, has _id**) | name, program, batch (String), rating (Number, no min/max), review_text, pros [String], cons [String], date (Date), isVerified (Boolean) |

Single nested objects:
- `how_to_reach`: by_air, by_train, by_road (String).
- `hostel_info` (`_id:false`): available (Boolean, default false); boys_hostels, girls_hostels, total_capacity, fees_per_year, hostel_charges, misc_fees, total_fees, refundable_caution_fees (Number); facilities [String]; mess, wifi, security, laundry (Boolean, no default); notes (String).

### 1.4 Indexes
Declared: `{status:1,createdAt:-1}`, `{status:1,isFeatured:-1,createdAt:-1}`, `{status:1,stream:1,createdAt:-1}`, `{status:1,city:1,createdAt:-1}`, `{createdBy:1,status:1}`; implicit unique on `name` and `slug`. The comment says the collection had ~274 docs.

### 1.5 Controller query patterns (`college.controller.js`)
- `GET /colleges`: filter `status` (explicit; else admin=all, agent = `$or[published, own draft, own pending]`, public = published), `city`, `stream` (exact match), `featured=true` -> `isFeatured:true`, `search` -> `$or[name regex i, city regex i]`. **Bug: `search` assigns `filter.$or` and overwrites the agent visibility `$or`, so an agent who searches can see other agents' drafts.** Sort: `isFeatured desc` (only when featured=true) then `createdAt desc`. Paginate `skip/limit` (default 25) + `countDocuments`.
- Projection: default `-image_base64`; `fields=list` also drops `logo_base64` and HEAVY_SECTIONS = `reviews, faculty, faqs, news, about, facilities, courses_fees, admission_process, gallery, scholarships, cutoffs, placement_stats, hostel_info, alumni, history, how_to_reach, internship, details` (**`details` is not a schema field**). Comment: heavy parts are ~15 KB of a 21 KB doc. NOTE `highlights, quick_info, accreditations, rankings, placement_by_sector, sidebar_banners_*, faculty...` are NOT excluded from `list` (so list still carries them) - decide the list column set explicitly in SQL.
- `GET /colleges/:slug`: `findOne({slug})`, non-published hidden unless admin/owner. (Owner check `college.createdBy === userInfo.id` compares ObjectId to string with `===`: always false - latent bug.)
- `GET /colleges/featured`: `{isFeatured:true,status:'published'}` sort `-createdAt`, `-image_base64`.
- Pending: `{status:'pending_approval'}` sort `-createdAt` + `populate('createdBy','name email')` (works for agents only).
- Agent: `find({createdBy: agentId})` select `name city stream status createdAt`.
- Stats: counts by status, `isFeatured`; `$group` by `city`, by `stream`; sum of `$size(courses_fees)` over published colleges (= "course offerings").
- Writes: `findByIdAndUpdate(id, req.body, {runValidators:true})` (whole-array replacement semantics for every embedded array); `updateFeaturedStatus`, `updateRecommendedStatus`; soft delete -> `status='archived'`; permanent delete exists.
- Workflow: admin create -> `draft` (or body status); agent create/update -> `pending_approval`; approve -> `published` + `approvedBy/approvedAt` (+ agent stats `$inc`); reject -> `rejected` + `rejectionReason` + `rejectedAt`; archive via delete. `agent.college.controller.js` also does bulk create/update/delete by `createdBy`.
- External consumers: TOOLS_LOGIC_DOCUMENT.md says predictors read `college.cutoffs[] {program, exam, general, obc, sc, st}` and fee calculator reads `courses_fees` and `hostel_info.fees_per_year`.

### 1.6 PostgreSQL mapping proposal

**`colleges` (columns)** - everything scalar above, all filter/sort/list fields as real columns:
`id uuid pk, slug text unique not null, name text unique not null, short_name, established smallint, type text, stream text, city text, location, affiliation, campus_area text, total_students int, faculty_count int, student_faculty_ratio text, fees_min int, fees_max int, avg_placement int, highest_pkg int, median_placement int, placement_year text, rating numeric(3,2) default 4.0, review_count int default 0, is_featured bool, is_recommended bool, hostel bool, logo_url, cover_image_url, brochure_url, apply_url, about, history, internship text, naac_grade text, nirf_rank int, courses_count int, website, phone, email, address, meta_title, meta_desc text, seo_keywords text[], tags text[], specializations text[], entrance_exams text[] (merge both exam arrays), top_recruiters text[], status text check in (draft,pending_approval,published,archived,rejected) default 'draft', created_by_type text check in (admin,agent), created_by_admin_id uuid fk, created_by_agent_id uuid fk, approved_by uuid fk admins, approved_at, rejected_at timestamptz, rejection_reason text, how_to_reach jsonb, hostel_info jsonb, accreditations jsonb, highlights jsonb, quick_info jsonb, sidebar_banners jsonb, legacy_mongo_id text`.
- Money as `integer` (INR whole rupees, max seen 5,200,000; use `bigint` if any value > 2.1B); ratings `numeric(3,2)`.
- Replace the polymorphic `createdBy` with TWO nullable FKs (`created_by_admin_id`, `created_by_agent_id`) + `created_by_type`, CHECK exactly one matches the type. Resolve the existing mix by looking up each stored id in Admin then Agent during migration.
- Drop `avg_rating`/`total_reviews` (copy into `rating`/`review_count` if the latter are default) and `naac_grade`->keep. Merge `entrance_exams_accepted` into `entrance_exams`. Drop `courses` text array (derive from `college_courses`). Decide `hostel` vs `hostel_info.available`: keep `hostel` bool, sync by trigger/check.
- Drop `sidebar_image_1/2` after folding into `sidebar_banners` slot 1/2 when the slot list is empty (that is exactly the app's fallback rule). Drop `*_base64` after uploading to Storage (`logo_base64`/`image_base64`/`alumni[].image_base64`).

**Child tables (1-to-many; queried, aggregated or large and tabular)**
- `college_courses` (from `courses_fees`): `id, college_id fk on delete cascade, position int, program text, duration, eligibility, selection, total_fees int, fees_per_year int, mode_of_study text, exam text, median_salary int, seat_breakup text, course_level text, type_of_university text`. Reason: stats SUM(size) is a `count(*)`; fee/exam filters by tools; used for course-to-college joins with `courses.topColleges`. Index `(college_id, position)`; optionally `(course_level)`.
- `college_cutoffs`: `college_id, position, program, exam, year text, general, obc, sc, st text, category, overall_percent, qa_percent, dilr_percent, varc_percent`. Reason: predictor tool filters by exam+category. Keep values as text (they are "99.2 percentile"/"155 marks"); add parsed `general_value numeric` later via ETL if the predictor needs it. Index `(college_id, exam, year)`.
- `college_placement_stats`: `college_id, position, program, avg_package, median_package, highest_package int, placed_percent numeric(5,2), companies int`.
- `college_reviews` (from inline `reviews`): `id, college_id, name, program, batch, rating smallint check 1..5, review_text, pros text[], cons text[], review_date timestamptz, is_verified bool`. (A separate `Review` model also exists - out of scope; reconcile in the reviews audit.)
- Optional child (recommended for faculty and scholarships if admin later edits rows individually): `college_faculty`, `college_gallery` (with `gallery_type` check), `college_alumni`. Acceptable alternative: jsonb (below).

**Stay jsonb on `colleges`** (always read/written whole with the college, never filtered, no cross-row queries): `highlights, quick_info, accreditations, sidebar_banners ({"1":[{url,link}],"2":[],"3":[]}), how_to_reach, hostel_info, admission_process, placement_by_sector, rankings, scholarships, facilities, faculty, gallery, news, faqs, alumni`. Reason: ordered presentation lists, whole-array replacement semantics in the API, 21 KB docs; list endpoint excludes them. If using list/detail views split: create view `colleges_list` selecting only card columns.
- If you want validation, add a `CHECK (jsonb_typeof(x)='array')` per jsonb array column.

**Indexes**: unique `(slug)`, unique `(name)`; `(status, created_at desc)`, `(status, is_featured desc, created_at desc)`, `(status, stream, created_at desc)`, `(status, city, created_at desc)`, `(created_by_agent_id, status)`; GIN trigram on `name` and `city` for the `ILIKE` search; partial index `where status='published'` on `(is_featured, created_at desc)` for the featured endpoint.

**Slug & status notes**: store a `college_slug_history(slug text primary key, college_id fk)` so renames stop breaking URLs (Blog already needs this). Normalise legacy slugs (trim hyphens) and keep old value in history. `status` values: draft, pending_approval, published, archived, rejected (archived = soft delete; no `deleted_at`). Public visibility rule = `status='published'`.

### 1.7 Traps (College)
1. Duplicated/overlapping fields: `rating/review_count` vs `avg_rating/total_reviews`; `entrance_exams` vs `entrance_exams_accepted`; `hostel` vs `hostel_info.available`; `courses[]` vs `courses_fees[].program`; `fees_min/max` vs per-course fees; `naac_grade`/`nirf_rank` vs `accreditations[]`/`rankings[]`; `faculty_count` vs `faculty[]`; `highest_pkg` vs `placement_stats.highest_package`; `image_url` vs `image_base64` vs `logo_*`; legacy `sidebar_image_1/2` vs `sidebar_banners_*`; embedded `alumni[]` vs the separate `Alumni` collection (different purpose: curated vs user-submitted).
2. Base64 images inline (`logo_base64`, `image_base64`, `alumni[].image_base64`). Cloudinary URLs preferred but old records not yet migrated.
3. Free-text enums: `type`, `stream`, `city`, `affiliation`, `courses_fees.course_level/mode_of_study/type_of_university`, `accreditations.body`. These drive filters and group-bys, so spelling variants will split counts. Build lookup tables or at least normalise before load.
4. Numeric facts stored as strings: cutoffs ("99.2 percentile", "155 marks"), rankings.rank ("#42"), scholarships.amount, placement fields, `valid_till`, news `date` ("10 July 2026", not a date).
5. Docs/other tools reference non-existent paths: `details.courses_fees`, `college.feesRange` (TOOLS_LOGIC_DOCUMENT.md lines 126, 200) vs schema `fees_min/fees_max` and top-level `courses_fees`. Whoever consumes these (tools/agents/frontend) must be mapped to the new columns. `details` is also in HEAVY_SECTIONS but does not exist.
6. Polymorphic `createdBy` (ref says Agent, holds admin ids); string-vs-ObjectId `===` comparison bug; search overriding visibility filter (see 1.5).
7. Slug has no trailing-hyphen trim, regenerates on rename with no history, and regex differs from Course/Exam (which strip punctuation instead of hyphenating).
8. `reviews` and `sidebar` inline sub-docs carry Mongo `_id` where others do not (pick whether to preserve ids; not needed).
9. Mongo `$size(courses_fees)` stats become `count(*)` per published college - keep an index `(college_id)`.

---

## 2. Course

- `Course.js` / `courses`. Timestamps: yes. Naming style camelCase.
- Slug hook `pre('save')`: if `!slug && name` then `slug = (fullName||name).toLowerCase().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'') + '-pune'`. Controller does the same and on a clash appends `-` + last 4 digits of `Date.now()` (not collision-proof). On rename (`name` changed and no explicit slug) the slug is regenerated - URL change without history. Bulk upload upserts by slug.
- Indexes: `{level:1,stream:1}`, `{status:1}`, unique `slug`.

### 2.1 Fields

| Path | Type | Req | Default | Constraints |
|---|---|---|---|---|
| name | String | yes | - | trim |
| fullName, shortName | String | no | - | trim |
| slug | String | yes | - | unique, lowercase, trim |
| level | String | yes | - | enum `UG, PG, Diploma, Certificate, After 10th, Doctorate, Advanced Masters, Post Graduation, Graduation, Post Doctorate, Certification, Others` |
| stream | String | yes | - | enum `Engineering, Medical, MBA, Management, Law, Arts, Commerce, Science, Design, Architecture, Pharmacy, Nursing, Education, Hotel Management, Agriculture, Animation, Fashion Design, Mass Communication, Computer Application, Finance, Accounting, Others` |
| specialization | String | no | - | trim |
| mode | String | no | 'Full-time' | enum `Full-time, Part-time, Distance, Online, Hybrid` |
| duration | String | yes | - | free text "4 Years" |
| totalSemesters | Number | no | - | |
| description | String | yes | - | |
| about, overview | String | no | - | |
| highlights | [{title,value}] | | | `_id:false` |
| eligibility | object | | | minPercentage Number default 50; requiredSubjects [String]; graduationRequired Boolean default false; minGraduationPercentage Number; workExperienceYears Number default 0; ageLimit String; details String |
| admissionProcess | [{step Number,title,description}] | | | |
| entranceExams | [String] | | | |
| importantDates | [{event,date}] | | | date is String |
| applicationMode | String | no | 'Online' | enum `Online, Offline, Both` |
| fees | object | | | min, max, total, perYear, hostelPerYear, otherCharges (Number default 0); scholarshipAvailable Boolean default false |
| avgSalary | {min Number def 0, max Number def 0} | | | |
| topRecruiters, careerOptions | [String] | | | |
| jobRoles | [{title, avgSalary Number, description}] | | | |
| skills, specializations, subjects | [String] | | | |
| syllabus | [{yearOrSemester String, subjects [String]}] | | | |
| topColleges | [{name, slug, fees Number, rating Number}] | | | denormalised soft ref to College.slug |
| totalCollegesOffering | Number | | 0 | |
| pros, cons | [String] | | | |
| faqs | [{question,answer}] | | | |
| relatedCourses | [String] | | | slugs of other courses |
| image_base64, image_filename | String | | '' | base64 inline |
| meta_title, meta_desc | String | | | |
| seo_keywords | [String] | | | |
| status | String | | 'draft' | enum `published, draft` |
| approvalStatus | String | | 'pending' | enum `pending, approved, rejected` |
| averageRating | Number | | 0 | |
| reviewCount | Number | | 0 | |
| createdBy | String | | 'admin' | admin NAME string (`req.admin?.name`) |

### 2.2 Controller queries (`course.controller.js`)
- List: filters `level`, `stream`, `status`, `approvalStatus` (exact; none applied by default - **public listing has no forced `status='published'`**, caller must pass it), `search` -> `$or[name, fullName, stream]` regex i; sort `-createdAt`; skip/limit (default 25); select `-image_base64 -syllabus -faqs -admissionProcess -jobRoles -about`.
- By slug / by id: full doc, no status check.
- By college: `find({status:'published','topColleges.slug': collegeSlug})` with the same exclusion projection (**array-of-subdoc query - needs a join table in SQL**).
- Stats: `countDocuments`, published, draft, `$group` by `level`, by `stream`.
- Update status: sets `status` and/or `approvalStatus` independently (no coupling; unlike Exam).
- Bulk upload: upsert by slug with `runValidators:false` on update.
- Workflow: two independent flags; `status` published/draft is the visibility one (but not enforced for public GET); `approvalStatus` pending/approved/rejected is informational. Default creates `draft + pending`.

### 2.3 PostgreSQL mapping proposal
**`courses`** columns: `id, slug unique, name, full_name, short_name, level text, stream text, specialization text, mode text, duration text, total_semesters smallint, description, about, overview, application_mode text, status text check(published,draft) default 'draft', approval_status text check(pending,approved,rejected) default 'pending', elig_min_percentage numeric(5,2) default 50, elig_required_subjects text[], elig_graduation_required bool, elig_min_graduation_percentage numeric(5,2), elig_work_experience_years smallint default 0, elig_age_limit text, elig_details text, fee_min/fee_max/fee_total/fee_per_year/fee_hostel_per_year/fee_other_charges int default 0, scholarship_available bool, salary_min/salary_max int, total_colleges_offering int default 0, average_rating numeric(3,2), review_count int, image_url text, meta_title, meta_desc, seo_keywords text[], entrance_exams text[], top_recruiters text[], career_options text[], skills text[], specializations text[], subjects text[], pros text[], cons text[], created_by text (keep as display name) + created_by_admin_id uuid null`.
- Flatten the fixed nested objects (`eligibility`, `fees`, `avgSalary`) into prefixed columns: fixed shape, numeric, filterable (fee range, min percentage).
- **Child table** `course_top_colleges(course_id fk cascade, college_id uuid fk null, college_slug text, college_name text, fees int, rating numeric, position)` - needed for `getCoursesByCollege`; prefer `college_id` FK resolved from slug during migration (keep `college_slug` for unresolved rows). Index `(college_id)`, `(course_id, position)`. Consider dropping `name/fees/rating` and joining to `colleges` (denormalised copies go stale).
- **jsonb**: `highlights, admission_process, important_dates, job_roles, syllabus, faqs`. `related_courses text[]` (slugs; or `course_related(course_id, related_course_id)` if FK integrity wanted).
- Enums as `text` + CHECK; the `level` enum has overlaps (UG/Graduation, PG/Post Graduation, Certificate/Certification) - normalise to one value set during load and keep a mapping table.
- Indexes: unique slug; `(level, stream)`; `(status)`; partial `where status='published'`; GIN trigram on `name, full_name`; `(college_id)` on child.
- Slug: keep the `-pune` suffix convention only for imports; for new rows generate in application code with an explicit unique-retry loop; add `course_slug_history`.
- `status` values: draft | published (+ `approval_status` pending | approved | rejected). Suggest folding to one lifecycle later; for migration keep both.

### 2.4 Traps (Course)
Two overlapping status fields with no enforced relation; `level` enum has synonyms; `stream` here is an enum while College.stream is free text (joins/filters between them will mismatch); `createdBy` is a name string (not a FK) while Exam/Blog also keep agent ObjectId; `image_base64` inline; `totalCollegesOffering` and `topColleges` are denormalised counters/snapshots that duplicate College data; `description` required but `about`/`overview` also present (triplicate copy); `duration` free text with `totalSemesters` separately; `relatedCourses` and `topColleges.slug` are unenforced slug references; `fees.min/max/total/perYear` overlapping; `-pune` suffix hard-coded in slug.

---

## 3. Exam

- `Exam.js` / `exams`. Timestamps: yes.
- Slug hook: if `!slug && name` then `name.toLowerCase().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'')`. Controller: clash -> append `-` + 4 digits of `Date.now()`; update regenerates slug when `name` changes and no slug given. Seed loader upserts by slug (checks duplicates in file first because both `name` and `slug` are unique).
- Indexes: `{type:1,category:1}`, `{status:1}`, unique `name`, unique `slug`.

### 3.1 Scalar fields

| Path | Type | Req | Default | Constraints |
|---|---|---|---|---|
| name | String | yes | - | trim, **unique** |
| fullName, shortName | String | no | - | trim |
| slug | String | yes | - | unique, lowercase, trim |
| type | String | yes | - | enum `National, State, University, International` |
| category | String | yes | - | enum `Engineering, Medical, Management, Law, Design, Architecture, Pharmacy, Science, Arts, Commerce, Other` |
| streams | [String] | | | |
| conductedBy, conductingBody | String | | | duplicates (short vs full name of body) |
| officialWebsite, helplineEmail, helplinePhone | String | | | |
| description, about, overview | String | | | |
| examMode | String | | 'Online' | enum `Online, Offline, Both` |
| duration | String | | | "3 Hours" |
| totalMarks, totalQuestions | Number | | | |
| languages | [String] | | | |
| examFrequency | String | | | free text |
| totalCandidates | String | | | "20 Lakh+" |
| applicationMode | String | | 'Online' | enum `Online, Offline, Both` |
| negativeMarking | String | | | "No negative marking" |
| calculatorAllowed | Boolean | | false | |
| patternDescription, syllabusNote | String | | | |
| totalAcceptingColleges | String | | | "800+" |
| preparationTips, bestBooks, topCoachings, documentsRequired, examCenters, examDayTips, prohibitedItems, allowedItems | [String] | | | |
| totalExamCities | String | | | |
| counsellingAuthority, counsellingWebsite | String | | | |
| image_base64 | String | | '' | inline |
| meta_title, meta_desc | String; seo_keywords [String] | | | |
| status | String | | 'draft' | enum `published, draft` |
| approvalStatus | String | | 'pending' | enum `pending, approved, rejected` |
| createdBy | String | | 'admin' | admin name or agent name |
| createdByType | String | | 'admin' | enum `admin, agent` |
| createdByAgent | ObjectId ref Agent | | null | |
| approvedBy | ObjectId ref Admin | | null | |
| approvedAt, rejectedAt, publishedAt | Date | | | |
| rejectionReason | String | | | |

### 3.2 Nested objects / arrays (`_id:false`)
- `eligibility`: minAge, maxAge (String), minPercentage (Number), requiredSubjects [String], attempts (String), details (String).
- `resultInfo`: howToCheck, scorecard, validity, tieBreaking, normalisation, counsellingStart (String).
- `careerProspects`: description (String), jobRoles [String], avgStartingSalary (String), topRecruiters [String], higherStudies [String].
- Arrays: `highlights[{title,value}]`; `importantDates[{event,date,note}]`; `applicationFees[{category,amount Number}]`; `patternSections[{section, questions Number, marks Number, time String, negativeMarking String}]`; `syllabusTopics[{subject, topics [String]}]`; `previousCutoffs[{year, college, program, general, obc, sc, st}]` (all String); `acceptingColleges[{name, slug, cutoff}]`; `preparationTimeline[{phase, weeks, focus, hoursPerDay, tips [String]}]`; `counsellingProcess[{step Number,title,description,duration}]`; `reservation[{category, percentage String, description}]`; `yearWiseStats[{year, registrations, appeared, qualified, qualifyingScore, topScore}]` (all String); `newsUpdates[{date,title,link,tag}]`; `faqs[{question,answer}]`.

### 3.3 Controller queries (`exam.controller.js`, `agent.exam.controller.js`)
- List: filters `status`, `category`, `type` (exact), `search` -> `$or[name, fullName]` regex; sort `-createdAt`; limit default 50; select `-image_base64 -syllabusTopics -previousCutoffs -patternSections -faqs -about`. No default status filter (caller supplies `status=published`).
- By slug / id: full doc. Pending list: `{approvalStatus:'pending', createdByType:'agent'}` + `populate('createdByAgent','name email')`.
- Workflow `updateExamStatus`: `status` can be set directly. `approvalStatus='approved'` => also `status='published'`, `approvedBy`, `approvedAt`, `publishedAt=now`, agent stat `$inc`; `'rejected'` => `rejectionReason`, `rejectedAt` (status unchanged). Bulk upload upserts by slug with `runValidators:false`.
- Seed data (`seeds/exams.seed.json`): 36 exams, all `published/approved`; types National 16/University 11/State 8/International 1; categories Management 17, Engineering 16, Architecture/Law/Medical 1 each; all totalMarks ints; `image_base64` empty in seed.

### 3.4 PostgreSQL mapping proposal
**`exams`** columns: all scalars + `type, category, exam_mode, application_mode, status, approval_status, created_by_type` as text+CHECK; `created_by text, created_by_agent_id uuid fk, approved_by uuid fk, approved_at, rejected_at, published_at timestamptz, rejection_reason`; `total_marks int, total_questions int, calculator_allowed bool`; text arrays for all `[String]`; `image_url`. Flatten `eligibility` (`elig_min_age, elig_max_age, elig_min_percentage numeric, elig_required_subjects text[], elig_attempts, elig_details`), `resultInfo` (`result_*`), `careerProspects` (`career_*`) - small fixed shapes.
- **Child tables** worth having: `exam_important_dates(exam_id, position, event, date_text, note)` (calendar/upcoming-dates features), `exam_accepting_colleges(exam_id, college_id null, college_slug, college_name, cutoff text, position)` (exam <-> college linking, query "exams accepted by college X"), `exam_previous_cutoffs(exam_id, year, college, program, general, obc, sc, st)` (kept text) - optional.
- **jsonb**: `highlights, application_fees, pattern_sections, syllabus_topics, preparation_timeline, counselling_process, reservation, year_wise_stats, news_updates, faqs`. Reasoning: ordered presentation blocks, whole-doc reads on slug page, list endpoint already excludes the heaviest (`syllabusTopics, previousCutoffs, patternSections, faqs, about`). Use a `exams_list` view for card fields.
- Indexes: unique slug, unique name; `(type, category)`; `(status)`; partial published index; trigram on `name, full_name`; `(approval_status, created_by_type)` for the pending queue.
- Slug handling: as Course (no `-pune` suffix); add history table; date-suffix collision hack should become a retry with `-2`, `-3`.
- Status values: `status` draft|published; `approval_status` pending|approved|rejected; `published_at` set on approval. Use a CHECK or trigger: `approval_status='approved'` implies `status='published'` only via the approval action, not as a constraint (admin can toggle status directly).

### 3.5 Traps (Exam)
Duplicate concepts: `conductedBy` vs `conductingBody`; `description` vs `about` vs `overview`; `examMode` vs `applicationMode` (same enum, different meaning, easy to confuse); top-level `negativeMarking` vs `patternSections.negativeMarking`; `totalExamCities` vs `examCenters.length`; `totalAcceptingColleges` string vs `acceptingColleges[]`; `totalCandidates` string vs `yearWiseStats.registrations`. Numeric-ish fields stored as text (`time`, `percentage`, `weeks`, `hoursPerDay`, cutoffs mixing percentile/marks/rank). `category` enum includes `Other` but Course.stream has `Others` and College.stream free text. `createdBy` string + `createdByAgent` ObjectId + `createdByType` triple; `status` + `approvalStatus` overlap (`publishedAt` only set on approval path, not when status toggled directly). `acceptingColleges.slug` is an unenforced soft ref to College.slug. `image_base64` inline. Slug collision suffix uses `Date.now()` slice. Controller `createdBy` for agents (`agent.exam.controller.js`) differs from admin path.

---

## 4. Blog

- `Blog.js` / `blogs`. Timestamps: yes.
- Hooks `pre('save')`: (a) if `title && !slug` then `slug = title.toLowerCase().replace(/[^a-zA-Z0-9]/g,'-').replace(/-+/g,'-')` (model version does NOT trim hyphens, controller `createSlug` DOES trim `^-|-$`); (b) if `approvalStatus==='approved' && !publishedAt` then `publishedAt=new Date()`. Hooks do not run for `findByIdAndUpdate` (the controller sets `publishedAt` itself).

### 4.1 Fields

| Path | Type | Req | Default | Constraints |
|---|---|---|---|---|
| title | String | yes | - | trim, **unique** |
| slug | String | yes | - | unique, lowercase, trim |
| oldSlugs | [String] | no | [] | **index (multikey)** - previously published slugs |
| excerpt | String | yes | - | |
| content | String | yes | - | HTML body (largest field) |
| author | String | no | 'Admin' | |
| category | String | yes | - | enum `Admission, Exam, College, Career, Scholarship, News, Engineering, MBA, Medical, Exams, Student Life, Fees & Finance, Scholarships, Placements, Careers` |
| tags | [String] | | | |
| coverImage | String | | | URL |
| readTime | String | | | free text "5 min" |
| approvalStatus | String | | 'pending' | enum `pending, approved, rejected` |
| createdBy | String | | 'admin' | name string |
| createdByType | String | | 'admin' | enum `admin, agent` |
| createdByAgent | ObjectId ref Agent | | null | |
| approvedBy | ObjectId ref Admin | | null | |
| approvedAt, rejectedAt, publishedAt | Date | | | |
| rejectionReason | String | | | |
| views | Number | | 0 | |
| meta_title, meta_desc | String; seo_keywords [String] | | | |

No `status` field: `approvalStatus` is the publish flag.

### 4.2 Controller queries (`blog.controller.js`)
- List: query param `status` -> `'all'` = no filter (admin), other value -> `approvalStatus=value`, none -> `approvalStatus='approved'` (public). `category` exact, `search` -> `title` regex i. Sort `-createdAt` (note: not by `publishedAt`). `fields=list` -> `-content`. Paginate (default 25) + count.
- By slug: `findOne({$or:[{slug}, {oldSlugs: slug}]})` then `updateOne $inc views` (one write per page view). By id.
- Update: slug never changes unless body sends `slug` or `regenerateSlug:true`; on change checks clash against other blogs' `slug` only (**not against other blogs' `oldSlugs`**), pushes old slug into `oldSlugs` (Set-deduped).
- Status: `pending|approved|rejected`; approved sets `publishedAt/approvedBy/approvedAt` (**publishedAt is overwritten on every re-approval**), rejected sets reason/time.
- Create: admin => `approvalStatus = body.approvalStatus || 'approved'`, `publishedAt=now`; agent => `pending`, `createdByType='agent'`, `createdByAgent`.
- Pending list: `{approvalStatus:'pending', createdByType:'agent'}` + populate agent. Agent's own: `find({createdByAgent})`.

### 4.3 PostgreSQL mapping proposal
**`blogs`**: `id, slug text unique not null, title text unique not null, excerpt text not null, content text not null, author text default 'Admin', category text not null check(...15 values), tags text[], cover_image_url text, read_time text, approval_status text default 'pending' check in (pending,approved,rejected), created_by text, created_by_type text check(admin,agent), created_by_agent_id uuid fk, approved_by uuid fk, approved_at, rejected_at, published_at timestamptz, rejection_reason text, views int default 0, meta_title, meta_desc, seo_keywords text[]`.
- `oldSlugs` -> **child table** `blog_slug_history(slug text primary key, blog_id uuid fk cascade, created_at)` instead of `text[]`: gives a single global uniqueness guarantee (a new slug can never collide with an old one) and an index lookup `slug = $1 UNION history`. Resolve with `select b.* from blogs b where slug=$1 or id=(select blog_id from blog_slug_history where slug=$1)`.
- `content` stays one `text` column (HTML); TOAST handles size; list queries must not `select *` (replicate `fields=list`).
- Views: update with atomic `update blogs set views=views+1` (fine) or batch via a counter table/`rpc` to avoid a write per page view and RLS friction.
- Category: `text` + CHECK, but **collapse duplicates** at migration (Exam/Exams, Scholarship/Scholarships, Career/Careers) via a mapping; keep old values accepted if data cannot be remapped. Add `categories` lookup table if the admin edits categories.
- Indexes: unique slug, unique title; `(approval_status, published_at desc)` (public listing should sort by published_at); `(category, approval_status)`; partial index `where approval_status='approved'`; GIN trigram on `title`; GIN `tags`; `(created_by_agent_id)`.
- Slug handling: model hook has no trim, controller trims; existing slugs could have trailing hyphens. Normalise during load. New slugs generated in app with uniqueness check against `blogs.slug` AND `blog_slug_history.slug`.
- Status values: `pending | approved | rejected` (approved == published). Consider adding a `draft` state; currently none exists.

### 4.4 Traps (Blog)
Category enum has singular/plural duplicates; `publishedAt` semantics inconsistent (hook sets once, controller overwrites on re-approval, admin create sets at creation even if `approvalStatus` is `pending`); sort uses `createdAt` not `publishedAt`; `createdBy` (name) vs `createdByAgent` (id) duplication; collision check ignores `oldSlugs`; `readTime` free text; views inflated by crawlers (every GET writes); `coverImage` is URL (good) but `content` may contain inline base64 `<img>` - scan for `data:image` before migrating; title unique and slug unique are separately enforced (title edits that collide fail even though slug does not change).

---

## 5. GuidePageContent (primary) and GuidePageContentPages (secondary cluster)

- `GuidePageContent.js` -> collection `guidepagecontents` on the **primary** connection (legacy pages). `GuidePageContentPages.js` -> same schema bound to a second Mongo cluster via `config/pagesDb` (null when `PAGES_MONGO_URI` unset). Same collection name on the other cluster. Timestamps: yes. No hooks, no virtuals, no explicit extra index (unique slug only).
- `services/guides.service.js` merges both: results de-duped by `slug` with **pages cluster winning**, each tagged `_source: 'primary'|'pages'` (not stored). New guides are written to pages cluster; update/delete find which DB owns the `_id`; slug uniqueness checked across both; bulk upsert by slug (`mode skip|overwrite`).

### 5.1 Fields

| Path | Type | Req | Default | Notes |
|---|---|---|---|---|
| slug | String | yes | - | unique, trim (not lowercased) |
| category | String | no | 'engineering' | comment: engineering/mba/medical/law/other; seed also has `design`, `commerce` -> free text |
| title | String | yes | - | H1 |
| metaTitle, metaDescription, breadcrumbLabel | String | no | '' | |
| previewText | String | no | '' | 5-8 lines before "Read more" |
| sections | [sectionSchema] | | | `_id:false`; see below |
| stats | [statSchema] | | | icon (default emoji 🏛️), value, label (String, default '') |
| filters | filterSchema | | `{}` -> defaults | stream '', type '', feesMax Number 2,500,000, exam '', sortBy 'rating' (rating\|fees_low\|fees_high\|placement\|nirf), keywords [String] |
| isActive | Boolean | | true | |
| order | Number | | 0 | |

`sectionSchema`: `type` (required, enum `quickAnswer, paragraph, heading2, heading3, bullets, numbered, table`), `text` String default '', `items` [String], `tableHeaders` [String], `tableRows` `[[String]]` (2-D array). Seed (50 guides) section type counts: heading2 324, bullets 140, table 84, quickAnswer 50, numbered 50, paragraph 50.

### 5.2 Queries
- Public list: `find({isActive:true}).select('slug category title metaTitle filters order createdAt')` on both DBs, merged, sorted `order asc, createdAt asc` (done in JS).
- By slug: `findOne({slug, isActive:true})` (pages first, then primary).
- Admin list: everything; counts per DB.
- Writes: create (new -> pages), update by id, delete by id, bulk upsert by slug.

### 5.3 PostgreSQL mapping proposal
Merge both clusters into **one table `guide_pages`**: `id, slug text unique not null, category text default 'engineering', title text not null, meta_title, meta_description, breadcrumb_label, preview_text text, sections jsonb not null default '[]', stats jsonb default '[]', filters jsonb default '{...defaults}', is_active bool default true, sort_order int default 0, source text check in (primary,pages) null (migration provenance only), legacy_mongo_id text`.
- `sections`, `stats`, `filters` stay **jsonb**: heterogeneous ordered content blocks (including 2-D `tableRows`), always read whole, never filtered; a child table would add 6-7 rows per guide with no query benefit. `filters` is configuration consumed by the college-list page (could be flattened to `filter_stream, filter_type, filter_fees_max, filter_exam, filter_sort_by, filter_keywords text[]` if the catalogue needs to query "guides for stream X" - not currently done).
- Validate `sections[*].type` with a CHECK function or trigger (jsonb path check) against the 7-value list.
- Indexes: unique slug; `(is_active, sort_order, created_at)`.
- Migration rule: union both clusters; on a slug present in both, take the **pages** copy (matches service precedence) and log the dropped primary row.
- Slug: supplied by admin (no generation), `trim` only; enforce lowercase on new rows; `is_active` is the only visibility flag (no draft/approval workflow).

### 5.4 Traps (Guides)
Split storage across two clusters with same slug possible in both (pages wins; `_source` is computed, not stored); `category` documented as a closed list but actually free; `filters.feesMax` default 25 lakh applies silently when seed provides `filters: {}` (all 50 seed rows); **seed rows carry a `status: 'published'` field that is not in the schema, so Mongoose drops it - `isActive` simply defaults to true**, do not map seed `status` to anything; emoji default icon; `order` not unique (ties broken by createdAt); sorting is done in JS, not DB.

---

## 6. OnlineContent.js (five models)

File declares five small collections plus a singleton, all `{ timestamps: true }`. Collections: `onlinecertifications`, `onlinetestimonials`, `onlinefaqs`, `onlinesteps`, `onlinesettings`. Shared read pattern (`onlineContent.controller.js`): public `find({isActive:true}).sort({order:1, createdAt:1})`; admin all with the same sort; create/update strip `_id, createdAt, updatedAt`; bulk: upsert-by-slug for certifications else plain create; delete hard.

### 6.1 OnlineCertification (`onlinecertifications`)
`title` String req trim; `slug` req unique lowercase trim (generated in controller from `slug||title` with `slugify`: lower, trim, `&`->`and`, non-alnum -> `-`, trim hyphens); `provider`, `category` String default ''; `level` String default 'Beginner' (comment: Beginner/Intermediate/Advanced - not an enum); `duration` String; `mode` default 'Online'; `fees` Number 0; `image_url`, `enroll_url`, `description` default ''; `is_featured` Boolean false (first tile double height); `order` Number 0; `isActive` Boolean true. Index `{isActive:1, order:1}`.
**PG**: table `online_certifications` with all as columns, `slug unique`, `fees int`, `sort_order int`, `is_active bool`; index `(is_active, sort_order, created_at)`. Category/level as text (no enum).

### 6.2 OnlineTestimonial (`onlinetestimonials`)
`name` req trim; `quote` req; `course`, `university`, `city`, `image_url` default ''; `rating` Number default 5 (no min/max); `order`, `isActive`. Index `{isActive:1, order:1}`. **PG**: `online_testimonials` columns; `rating smallint check 1..5`; same index. `course`/`university` are free text (not FKs to OnlineCourse/OnlineUniversity).

### 6.3 OnlineFaq (`onlinefaqs`)
`question`, `answer` req; `is_open` Boolean false (only one should be open, not enforced); `order`, `isActive`. **PG**: `online_faqs`; optional partial unique index `on (is_open) where is_open and is_active` to enforce single default-open FAQ (will fail if current data has several - clean first).

### 6.4 OnlineStep (`onlinesteps`)
`title` req; `description` default ''; `points` [String] default []; `image_url` ''; `order`, `isActive`. **PG**: `online_steps` with `points text[]`.

### 6.5 OnlineSettings (`onlinesettings`, singleton)
Controller `getSettings` does `findOne()` and creates `{}` on demand; update modifies the first doc. ~70 string fields with product-copy defaults:
- Hero: kicker_left ('UGC-DEB entitled universities only'), kicker_right ('NEW 2026'), heading_line1 ('Find your'), heading_italic ('online'), heading_underline ('in 5 minutes.'), rotating_words [String], lead, search_placeholder, primary_cta_label/href ('Search','/online/universities'), secondary_cta_label/href ('Talk to a Counsellor','/counselling'), `quick_chips` [{label, href}] (**inline: gets _id**), hero_image_url, `collage_images` [String], chip1_value/label ('500+','Online programs'), chip2_value/label ('₹6,000/mo','EMI from').
- Social proof: proof_avatars [String], proof_title, proof_subtitle. `stats` [{value Number, suffix String, label String}] (inline, gets _id).
- Band: band_heading, band_text, band_image_url, band_cta_label, band_cta_href.
- Sticky bar: sticky_title, sticky_subtitle, sticky_primary_label/href, sticky_secondary_label/href.
- ticker_items [String]; CTA: cta_heading, cta_text, cta_image_url, cta_primary_label/href, cta_secondary_label/href.
- Section headings: degrees_eyebrow/heading, unis_eyebrow/heading/text, steps_eyebrow/heading, certs_eyebrow/heading/text, quotes_eyebrow/heading, faq_eyebrow/heading.
**PG**: single-row table `online_settings (id smallint primary key default 1 check (id=1), data jsonb not null default '{}', updated_at)`. Reason: ~70 copy fields, edited as one form, never queried; defaults should live in application code/seed row (Mongo applied defaults at create; PG will not unless you store them). Alternative if typed validation is wanted: real columns grouped by section. Arrays (`rotating_words, collage_images, proof_avatars, ticker_items`) and object arrays (`quick_chips, stats`) stay inside jsonb either way. Upsert on `id=1`.

### 6.6 Traps (OnlineContent)
`order` reserved word; `level`/`mode` are free text with comments implying enums; `is_open` uniqueness is only a comment; `stats[].value` is Number while hero chip values are strings with currency symbols; settings defaults embed "2026" copy that will go stale; sticky bar is hidden by blank `sticky_title` (a data-driven switch, document it); bulk create for faqs/steps/testimonials is non-idempotent (re-upload duplicates rows) while certifications upsert by slug.

---

## 7. OnlineCourse

- `OnlineCourse.js` / `onlinecourses`. Timestamps: yes. Master degree catalogue ("Online MBA"...). Universities link by slug through `OnlineUniversity.programs`.
- Slug: set in controller `slugify(payload.slug || payload.name)` (lower, `&`->`and`, non-alnum -> `-`, trim). No model hook. Unique on `slug` only (`name` not unique).
- Index: `{isActive:1, order:1}` + unique slug. Snake_case naming (unlike Course).

### 7.1 Fields (all default '' / 0 / false / [] unless stated)
- Identity: `name` req trim; `full_name`; `short_name`; `slug` req unique trim lowercase.
- Classification: `level` enum `Bachelor's, Master's, Diploma, Certificate, Doctorate, PG Diploma` default `Master's` (**different vocabulary from Course.level**); `stream` free text; `specialization`; `mode` default '100% Online'; `delivery`; `language` default 'English'; `duration`; `min_duration`; `max_duration`; `total_semesters` Number; `credits` Number; `approval` [String] (UGC-DEB, AICTE, NAAC).
- Media: `image_url`, `logo_url`, `banner_url`, `brochure_url`; `gallery` [{image, caption}].
- Copy (all String): `description, overview, content, why_choose, curriculum, career_scope, exam_pattern, evaluation, who_should_do, vs_regular`.
- Eligibility: `eligibility` String; `eligibility_detail` {min_percentage Number, required_subjects [String], graduation_required Boolean, min_graduation_percentage Number, work_experience_years Number, age_limit String, details String}.
- Admission: `admission_process` [{step Number,title,description}]; `entrance_exams` [String]; `documents_required` [String]; `important_dates` [{event,date}]; `application_mode` String 'Online' (not enum); `application_fee` Number; `intake_sessions` [String].
- Fees: `fees_min, fees_max, fees_per_semester, fees_per_year, exam_fee, other_charges, emi_from` Number 0; `emi_available`, `scholarship_available` Boolean; `scholarship_note` String.
- Career: `avg_salary, salary_min, salary_max` Number; `career_options` [String]; `job_roles` [{title, avg_salary Number, description}]; `top_recruiters`, `industries` [String].
- Academics: `specialisations` [{name, description, scope}] (note British spelling; coexists with `specialization` String); `subjects`, `skills` [String]; `syllabus` [{term, subjects [String]}]; `higher_studies` [String].
- Decision aids: `pros`, `cons` [String]; `comparison` [{factor, online, regular}].
- Universities: `top_universities` [{name, slug, fees Number, rating Number}] (denormalised); `total_universities_offering` Number.
- Extras: `highlights`, `quick_info` [{label,value}]; `faqs` [{question,answer}]; `tags` [String]; `related_courses` [String] (slugs).
- Stats: `rating`, `review_count`, `course_count` (shown as "65 courses"; 0 => fall back to live university count).
- Display: `icon` (lucide name), `is_featured`, `is_trending`, `order`, `isActive`.
- SEO: `meta_title, meta_desc, seo_keywords`.

### 7.2 Queries (`online.controller.js`)
- Public list: `find({isActive:true}).sort({order:1,name:1})` + an aggregate on OnlineUniversity (`$match published, $unwind programs, $group by course_slug addToSet university _id`) to attach `university_count` per course.
- By slug: course + `OnlineUniversity.find({status:'published','programs.course_slug': slug}).sort({is_pune:-1,is_featured:-1,order:1})`.
- Admin: all sorted `order,name`; by id; create/update/delete (hard); bulk upsert by slug (`findOneAndUpdate upsert`, `runValidators`).

### 7.3 PostgreSQL mapping proposal
**`online_courses`** columns for identity/classification/fees/salary/stats/display/SEO (all scalar and text-array fields above), `eligibility_detail` flattened to `elig_*` columns; `approval text[]`, `entrance_exams text[]`, `documents_required text[]`, `intake_sessions text[]`, `career_options, top_recruiters, industries, subjects, skills, higher_studies, pros, cons, tags, related_courses, seo_keywords` as `text[]`. Money as `int`; `rating numeric(3,2)`.
- **jsonb**: `gallery, admission_process, important_dates, job_roles, specialisations, syllabus, comparison, highlights, quick_info, faqs`.
- Drop `top_universities` and `total_universities_offering` (derive from `online_university_programs`); keep `course_count` as override. Keep `fees_min/max` (catalogue values) distinct from per-university fees.
- Indexes: unique slug; `(is_active, sort_order, name)`; trigram on `name` if searched.
- `level`: text + CHECK of the 6 values (note apostrophes in `Bachelor's`/`Master's`; consider storing normalised codes `bachelors`, `masters` with a display map).
- Status: only `is_active bool` (no draft state).

### 7.4 Traps
`level` enum vocabulary mismatches `Course.level` and `OnlineUniversity.programs.level` (free string); `specialization` vs `specialisations`; `avg_salary` vs `salary_min/max`; `fees_min/max` vs per-year/semester; `top_universities` snapshot vs live join; `mode`, `application_mode`, `delivery` free text; 40+ long-text fields with `''` defaults (empty string vs NULL: decide and migrate consistently - recommend NULL-or-empty both allowed, app treats '' as blank); two long-form copy fields `content` + `overview` + `description` + `curriculum`/`career_scope` overlap.

---

## 8. OnlineUniversity

- `OnlineUniversity.js` / `onlineuniversities`. Timestamps: yes. Separate from College by design.
- Slug in controller: `slugify(slug || name)`, re-slugified on every write. Unique on `slug`; `name` not unique.
- Indexes: `{status:1, is_pune:-1, order:1}`; multikey `{ 'programs.course_slug': 1 }`; unique slug.

### 8.1 Fields
- Identity: `name` req trim; `slug` req unique trim lowercase; `short_name`; `logo_url`; `banner_url` (default '').
- Location: `city`, `state` ''; `is_pune` Boolean false (pins Maharashtra/Pune universities to top).
- `established_year` Number default null; `university_type` String ('State Private / Deemed / Central / Private' - free text); `naac_grade` String; `nirf_rank` Number default null; `ugc_deb_entitled` Boolean false; `approvals` [String].
- `rating`, `review_count` (0); `fees_min`, `fees_max` (0, stored not derived; synced by controller `syncFeeRange` from active programs with `total_fees>0`, only when programs non-empty); `emi_available` Boolean.
- `programs` [programSchema `_id:false`]: `course_slug` (req, -> OnlineCourse.slug), `course_name` (req, denormalised), `specialisation`, `level`, `duration`, `eligibility` (String ''), `total_fees`, `fees_per_semester`, `emi_from` (Number 0), `order` Number 0, `isActive` Boolean true.
- Copy: `about, why_choose, lms_details, exam_pattern, placement_support` String; `admission_process` [{step Number,title,description}]; `sample_certificate_url`, `brochure_url`; `highlights` [{label,value}]; `faqs` [{question,answer}].
- Flags: `high_in_demand`, `is_featured` Boolean false; `order` Number 0; `status` enum `draft, published` default 'draft'.
- SEO: `meta_title, meta_desc, seo_keywords`.

### 8.2 Queries
- Public list: `status:'published'`; optional `programs.course_slug = course`, `programs.level = level`, `is_pune`, `is_featured`, `rating >= n`, `name` regex i, fee band overlap (`fees_max >= feesMin` and `fees_min <= feesMax`); sort `{is_pune:-1, is_featured:-1, order:1, nirf_rank:1}`; limit capped at 100 (default 24); count.
- `/filters` aggregate: per `programs.course_slug+course_name` (only `programs.isActive != false`) count distinct universities; per `programs.level` (non-empty) count distinct universities; rating >=4 and >=3 counts; counts for `is_pune`, `high_in_demand`, total; fixed fee-range buckets.
- By slug: `{slug, status:'published'}`. Admin: all sorted `{order:1, createdAt:-1}`; by id.
- **Note**: the `course`/`level` filters match universities where ANY program matches, but the returned document still carries ALL programs (a program-level filter result is not returned separately).

### 8.3 PostgreSQL mapping proposal
**`online_universities`** columns for all scalars; `approvals text[]`; `established_year smallint`; `nirf_rank int null`; `fees_min/fees_max int`; `rating numeric(3,2)`; `status text check(draft,published) default 'draft'`; `about, why_choose, lms_details, exam_pattern, placement_support text`; `admission_process, highlights, faqs jsonb`; `seo_keywords text[]`.
- **Child table** `online_university_programs(id, university_id fk cascade, course_id uuid fk online_courses null, course_slug text not null, course_name text not null, specialisation text, level text, duration text, eligibility text, total_fees int, fees_per_semester int, emi_from int, sort_order int, is_active bool)`. Reason: queried by `course_slug` and `level`, aggregated for filter counts (`count(distinct university_id)` with `group by course_slug`), and is the many-to-many link between universities and online courses. Add FK `course_id` resolved from slug (keep `course_slug` for unmatched rows; reject orphans in a data-quality report). Indexes `(course_slug, university_id)`, `(level, university_id)`, `(university_id, sort_order)`. Drop `course_name` or keep and verify against `online_courses.name`.
- `fees_min/fees_max`: keep as columns, maintained by trigger on `online_university_programs` (`min/max(total_fees) filter (where is_active and total_fees>0)`), or compute through a view; preserves fee-band filter behaviour.
- Sorting: `order by is_pune desc, is_featured desc, sort_order asc, nirf_rank asc nulls first, id` (nulls first replicates Mongo).
- Indexes: unique slug; `(status, is_pune desc, sort_order)`; trigram on `name`.
- Status values: draft | published (published visible to public).

### 8.4 Traps
`programs.level` free string (not the OnlineCourse enum); `course_name` denormalised (will drift from master name); `fees_min/max` stored duplicates that go stale if programs are edited outside the controller (bulk path uses same `buildUniversityPayload` so OK, but direct DB edits are not); `university_type` and `naac_grade` free text; `nirf_rank` null sorts first in Mongo; slug re-slugified on every update (renaming `slug` field mid-flight is silent); `rating` filter applies to stored static rating not computed; `is_pune` pins by flag not by `state/city`.

---

## 9. Alumni

- `Alumni.js` / `alumnis`. Timestamps: yes (and `createdAt` is ALSO declared explicitly with `default: Date.now` - redundant). No hooks.

| Path | Type | Req | Notes |
|---|---|---|---|
| name | String | yes | |
| email | String | yes | no format validation, not unique, **PII** |
| collegeId | ObjectId ref College | yes | |
| collegeName | String | yes | denormalised from College.name |
| graduationYear | Number | yes | |
| currentRole, company | String | yes | |
| location, linkedin, photo, message | String | no | `photo` URL (or possibly base64) |
| approvalStatus | String | no | default 'pending', enum `pending, approved, rejected` |

- Index: `{collegeId:1, approvalStatus:1}`.
- Queries: public submit (`create(req.body)` - entire body mass-assigned, so a submitter could set `approvalStatus:'approved'`; **no protection**); list: `collegeId` filter, `approvalStatus` default `'approved'`, `populate('collegeId','name slug')`, sort `-graduationYear`, skip/limit (25); status update (enum validated); hard delete. No pagination of admin pending beyond `status=pending`.
- **PG**: `alumni(id uuid pk, college_id uuid not null references colleges(id) on delete cascade, college_name text not null, name text not null, email text not null, graduation_year smallint not null check (graduation_year between 1900 and 2100), current_role text not null, company text not null, location text, linkedin text, photo_url text, message text, approval_status text not null default 'pending' check(...), created_at, updated_at)`. Table name `alumni` (plural is the same word). Rename `current_role` carefully: `CURRENT_ROLE` is a reserved SQL keyword - use column `role_title` or quote it. Index `(college_id, approval_status, graduation_year desc)`.
- Keep `college_name` only as a snapshot; prefer join. RLS: anon INSERT with `approval_status` forced to 'pending' (column default + policy `with check (approval_status='pending')`), anon SELECT only approved rows and **exclude `email`** (create a `public_alumni` view without email).
- Status values: pending -> approved | rejected.
- Traps: email exposed through public list endpoint (it returns whole docs); mass assignment of `approvalStatus`; `collegeId` has no FK enforcement in Mongo (orphans possible); `collegeName` drift; duplicate createdAt definition; distinct from embedded `College.alumni[]`.

---

## 10. Accommodation

- `Accommodation.js` / `accommodations`. Timestamps: yes. **No slug hook** (slug supplied by client; `lowercase:true` only). No indexes besides unique slug.

### 10.1 Fields

| Path | Type | Req | Default | Constraints |
|---|---|---|---|---|
| name | String | yes | - | trim |
| slug | String | yes | - | unique, lowercase |
| type | String | yes | - | enum `PG (Boys), PG (Girls), PG (Unisex), Hostel, Flat/Sharing` |
| verified | Boolean | | false | |
| active | Boolean | | true | soft delete flag |
| address | String | yes | - | |
| area | String | | | "Kothrud" |
| lat, lng | Number | | | |
| distanceFromCollege | String | | | "1.2 km from COEP" |
| nearColleges | [String] | | | names or slugs (comment says either) |
| photos | [String] | | | URLs |
| priceMin, priceMax | Number | | | monthly rent |
| priceIncludes | String | | | free text |
| amenities | object | | | wifi, food, laundry, water24x7, cctv, powerBackup, ac, gym, parking (all Boolean default false) |
| contactName, contactPhone, contactWhatsapp | String | | | PII |
| rating | Number | | 0 | min 0, max 5 |
| reviewCount | Number | | 0 | |
| reviews | [reviewSchema] | | | **has _id** (schema does not set `_id:false`): studentName (req), rating (req, min 1, max 5), comment (req, maxlength 500), helpful (Number 0), createdAt (Date default now) |

### 10.2 Queries
- List: `{active:true}` + `area` regex i, `type` exact, `college` -> `nearColleges: {$in:[RegExp(college,'i')]}` (substring match on any element), `verified=true`, `minPrice` -> `priceMin >= n`, `maxPrice` -> `priceMax <= n` (both are strict containment, not overlap), `amenity` -> `filter['amenities.'+amenity]=true` (**dynamic key from query string; unvalidated**). Sort `{verified:-1, rating:-1}`; skip/limit (default 20); count.
- By slug `{slug, active:true}`.
- Add review: loads doc, pushes review, recomputes `rating = round(avg*10)/10` and `reviewCount`, `save()` (races under concurrency).
- Create/update (mass assign), "delete" = `active:false`.

### 10.3 PostgreSQL mapping proposal
**`accommodations`**: `id, slug text unique not null, name text not null, type text not null check in (5 values), verified bool default false, active bool default true, address text not null, area text, lat numeric(9,6), lng numeric(9,6), distance_from_college text, near_colleges text[], photos text[], price_min int, price_max int, price_includes text, amenity_wifi, amenity_food, amenity_laundry, amenity_water_24x7, amenity_cctv, amenity_power_backup, amenity_ac, amenity_gym, amenity_parking bool not null default false, contact_name, contact_phone, contact_whatsapp text, rating numeric(2,1) default 0 check 0..5, review_count int default 0`.
- Amenities as **9 boolean columns** (fixed, validated set, filterable; the dynamic key filter becomes a whitelist). Alternative: `amenities jsonb` + GIN `@>` if the set will grow.
- **Child table** `accommodation_reviews(id, accommodation_id fk cascade, student_name text not null, rating smallint not null check 1..5, comment text not null check (char_length(comment)<=500), helpful int default 0, created_at timestamptz default now())`. Maintain `rating`/`review_count` via trigger (`round(avg(rating),1)`) to remove the race.
- `near_colleges text[]` with GIN + `unnest ilike` for substring search, or better a join table `accommodation_near_colleges(accommodation_id, college_id null, label text)` once names are resolved to College slugs. Keep `text[]` for first migration (names/slugs are mixed).
- `lat/lng`: numeric, or `geography(Point)` via PostGIS if proximity search is wanted.
- Indexes: unique slug; `(active, verified desc, rating desc)`; `(type)`; trigram on `area`; GIN on `near_colleges`; `(price_min, price_max)`.
- Slug: no generation exists; generate in app from `name + area`, lowercase, unique. Status: `active` + `verified` flags only (no draft).
- Traps: `nearColleges` mixes names and slugs; `distanceFromCollege` free text tied to one college; `priceIncludes` free text duplicates amenities; price filters are containment not overlap; dynamic amenity key; contact PII public; reviews unauthenticated and unmoderated (and `helpful` never incremented anywhere in controller); photos may be base64 (not enforced - scan).

---

## 11. ExperienceVideo

- `ExperienceVideo.js` / `experiencevideos`. Timestamps: yes. Index `{isActive:1, order:1}`.
- Fields: `title`, `subtitle` ('' default); `source` enum `upload, youtube` default 'upload'; `videoUrl` ('' - for upload); `youtubeId` ('' - for youtube); `thumbnailUrl` ''; `duration` String ('' free text "2:14"); `order` Number 0; `isActive` Boolean true.
- Controller: `buildPayload` - for `youtube`: extracts 11-char id from many URL forms (`youtubeUrl`/`youtubeId`), blanks `videoUrl`, defaults thumbnail to `https://img.youtube.com/vi/{id}/maxresdefault.jpg`; for `upload`: requires `videoUrl`, blanks `youtubeId`; partial updates (e.g. `{isActive:false}`) skip validation; `reorder` takes `[{id,order}]` and updates each. Queries: public `{isActive:true}` sort `{order:1, createdAt:1}`; admin all.
- **PG**: `experience_videos(id, title text default '', subtitle text default '', source text not null default 'upload' check in (upload,youtube), video_url text, youtube_id text check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'), thumbnail_url text, duration text, sort_order int default 0, is_active bool default true, created_at, updated_at)` + `CHECK ((source='upload' and video_url is not null and youtube_id is null) or (source='youtube' and youtube_id is not null and video_url is null))`. Use NULL not '' for the unused field. Index `(is_active, sort_order, created_at)`. Optionally `duration_seconds int` (text "2:14" is display only). Reordering = one `update ... from (values ...)` in a transaction instead of N updates.
- Traps: validation lives only in the controller (model has none); '' vs NULL for the exclusive fields; thumbnail may be a hot-linked YouTube URL; `order` not unique; duration free text.

---

## 12. HeroSlide

- `HeroSlide.js` / `heroslides`. Timestamps: yes. No index.
- Fields: `title`, `subtitle` ('' default); **`image_base64`** String ''; `image_filename` ''; `order` Number 0; `isActive` Boolean true.
- Queries: public `{isActive:true}` sort `{order:1, createdAt:-1}`; admin all same sort; create/update (mass assign); delete 404s when missing (fixed bug noted in code comment); reorder via per-id updates (no validation that `order` is an array).
- **PG**: `hero_slides(id, title text default '', subtitle text default '', image_url text not null, image_filename text, sort_order int default 0, is_active bool default true, timestamps)`. **Convert each base64 to a file in Supabase Storage first**, store only the public URL (base64 in rows will bloat every homepage fetch). Index `(is_active, sort_order, created_at desc)`.
- Traps: images stored inline as base64 (likely hundreds of KB each, returned on every homepage load); no `image_url` column exists in Mongo at all, so the migration must create it; `image_filename` has no unique meaning; title/subtitle optional so a slide can be image-only.

---

## 13. SiteBanner

- `SiteBanner.js` / `sitebanners`. Timestamps: yes. One doc per slot; model also exports `SLOTS`.
- Fields: `slot` String req **unique**, enum `detail_1, detail_2, detail_3, home_after_courses, home_after_faq`; `banners` [{url String, link String}] (`_id:false`; link optional).
- Meaning: `detail_1..3` = sidebar banners on every course/exam/blog detail page and fallback for a college whose own `sidebar_banners_N` is empty; `home_after_courses`, `home_after_faq` = full-width homepage rows.
- Queries: public `find()` -> object keyed by slot with every known slot defaulted to `[]` and banners lacking `url` filtered out; write `PUT /:slot` upserts the whole list (`findOneAndUpdate upsert`), filtering rows without `url`.
- **PG**: `site_banners(slot text primary key check (slot in (...5 values)), banners jsonb not null default '[]', updated_at)`; validate `jsonb_typeof(banners)='array'`. Reason: 5 rows, list replaced wholesale, order is array order, never queried by element. If per-slide analytics or scheduling is planned, use `site_banner_slides(slot fk, position, url, link)` instead. The same shape is used by `colleges.sidebar_banners` (see College).
- Traps: whole-array replace (concurrent admin edits lose updates); no alt text/dimensions; URLs may be base64 data URIs if an admin pasted them (scan); the comment in the controller records a past bug where the truthiness check hid all stored banners - make sure the new API defaults all 5 slots.

---

## 14. Testimonial

- `Testimonial.js` / `testimonials`. Timestamps: yes. No index.
- Fields: `name` req; `college` req (free text, not FK); `course` '' ; `year` String '' ; `rating` Number default 5, min 1, max 5; `text` req; `initials` '' ; `color` default 'bg-orange-500' (a Tailwind class name stored as data); `isActive` Boolean true; `order` Number 0.
- Queries: public `{isActive:true}` sort `{order:1, createdAt:-1}`; admin all; CRUD; `seedTestimonials` inserts 6 defaults only when the collection is empty (COEP, SIBM, PICT, AFMC, VIT, MIT-WPU; colors bg-orange/purple/blue/green/red/pink-500).
- **PG**: `testimonials(id, name text not null, college text not null, course text, year text, rating smallint not null default 5 check 1..5, quote_text text not null (column `text` is allowed but confusing; name it `body`), initials text, color text default 'bg-orange-500', is_active bool default true, sort_order int default 0, timestamps)`. Optional `college_id uuid null references colleges` resolved by name/slug later. Index `(is_active, sort_order, created_at desc)`.
- Traps: `color` is a presentation class (Tailwind); `initials` derivable from `name`; `year` string; `college` free text (mismatch with College.name); a different `OnlineTestimonial` exists with other fields (do not merge).

---

## 15. NewsCache

- `NewsCache.js` / `newscaches`. Timestamps: yes. Uses `mongoose.models.NewsCache ||` guard (hot-reload safe).
- Fields: `key` String req **unique AND index:true (redundant duplicate index declaration)** - the college slug; `query` String (Google News query used); `items` [{title req, link req, source String, publishedAt Date}] (`_id:false`); `fetchedAt` Date default now.
- Usage (`news.controller.js`): look up `College.findOne({slug}).select('name short_name city')`, then `NewsCache.findOne({key: slug})`; fresh if `now - fetchedAt < 6h` (TTL enforced in code, **no Mongo TTL index**); else fetch Google News RSS (8 s timeout), filter relevance (distinctive-token match), drop items older than ~24 months, then `findOneAndUpdate({key}, {key, query, items, fetchedAt}, {upsert:true})`.
- **PG**: do **not migrate data** (it is a disposable cache). Create `news_cache(key text primary key, query text, items jsonb not null default '[]', fetched_at timestamptz not null default now(), created_at, updated_at)`; `items` as jsonb (snapshot of an external feed, always read whole). Index not needed beyond PK; add `fetched_at` index only if a purge job is added (`delete where fetched_at < now() - interval '30 days'`). Optionally `key` FK to `colleges(slug)` `on update cascade on delete cascade` so renames/deletes do not orphan (requires slug to be unique and stable - see College slug traps; skip FK if renames are frequent).
- Traps: orphaned keys after college rename/delete; duplicated index definition; TTL only in code; upsert race (two concurrent requests both fetch).

---

## Summary table (PG targets)

| Mongo model | PG table(s) | jsonb columns | Child tables |
|---|---|---|---|
| College | colleges | highlights, quick_info, accreditations, sidebar_banners, how_to_reach, hostel_info, admission_process, placement_by_sector, rankings, scholarships, facilities, faculty, gallery, news, faqs, alumni | college_courses, college_cutoffs, college_placement_stats, college_reviews, college_slug_history |
| Course | courses | highlights, admission_process, important_dates, job_roles, syllabus, faqs | course_top_colleges |
| Exam | exams | highlights, application_fees, pattern_sections, syllabus_topics, preparation_timeline, counselling_process, reservation, year_wise_stats, news_updates, faqs | exam_accepting_colleges, exam_important_dates (opt), exam_previous_cutoffs (opt) |
| Blog | blogs | none | blog_slug_history |
| GuidePageContent (+Pages) | guide_pages | sections, stats, filters | none |
| OnlineCertification | online_certifications | none | none |
| OnlineTestimonial | online_testimonials | none | none |
| OnlineFaq | online_faqs | none | none |
| OnlineStep | online_steps | none | none |
| OnlineSettings | online_settings (1 row) | data | none |
| OnlineCourse | online_courses | gallery, admission_process, important_dates, job_roles, specialisations, syllabus, comparison, highlights, quick_info, faqs | none |
| OnlineUniversity | online_universities | admission_process, highlights, faqs | online_university_programs |
| Alumni | alumni | none | none |
| Accommodation | accommodations | none | accommodation_reviews |
| ExperienceVideo | experience_videos | none | none |
| HeroSlide | hero_slides | none | none |
| SiteBanner | site_banners | banners | none |
| Testimonial | testimonials | none | none |
| NewsCache | news_cache | items | none |

## Top-level migration risks (ranked)
1. Slug integrity: College/Blog/Course/Exam each use a different slug algorithm; College and Blog hooks leave trailing hyphens; renames orphan URLs (College/Course/Exam have no history). Build `*_slug_history` and normalise.
2. Base64 images inline (College logo/cover/alumni, Course, Exam, HeroSlide, possibly Alumni photo/Accommodation photos/Blog content) - extract to Storage before load.
3. Two status systems (status + approvalStatus) on Course/Exam, one flag (approvalStatus) on Blog, five-state `status` on College, `isActive` on guides/online content. Define one visibility rule per table in RLS.
4. Polymorphic/duplicated author fields (`createdBy` string vs ObjectId vs type).
5. Free-text enums and text-typed numerics (cutoffs, ranks, amounts, dates) - keep text on first load, normalise via ETL later.
6. Soft references by slug (topColleges, acceptingColleges, programs.course_slug, relatedCourses, nearColleges, Testimonial.college) - resolve to FKs where possible and report orphans.
7. Mongo-vs-PG semantic differences: null-first sorting, whole-array replacement updates, no transactions on counters (Accommodation rating race), `$regex` -> trigram `ILIKE`.
