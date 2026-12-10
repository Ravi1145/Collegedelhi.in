# 04 - Admin Panel Analysis (college-pune-admin-panel -> Delhi rebuild)

Source analysed (read-only): `college-pune-admin-panel-main` - Next.js 14.2.0 (app router), React 18, Tailwind 3, `react-hot-toast`, `lucide-react`. `axios` is in package.json but **never imported** (all calls use `fetch`; there are **no axios interceptors**). No `middleware.ts`. No state library, no data-fetching library (SWR/React Query), no form library, no test suite. `.env*` files were not opened.

Counts: **66 `page.tsx` files** = 52 admin pages + 13 agent pages + 1 root redirect (`/` -> `/admin/login`); plus 3 layouts (`app/layout.tsx`, `admin/layout.tsx`, `agent/layout.tsx`) and 1 route handler (`app/api/revalidate/route.ts`). About 19.5k lines of TSX. **~138 distinct backend endpoints** (method + path, `:id`-normalised; 136 live + 2 defined-but-unused helpers) + 1 local proxy (`POST /api/revalidate`).

---

## 1. Cross-cutting mechanisms

### 1.1 Backend base URL
- `lib/api.ts`: `API_URL = process.env.NEXT_PUBLIC_API_URL || "https://college-pune-backend-t12.vercel.app/api"`. Every page imports it (comment in file says 40+ files used to carry their own fallback).
- Three different backend hosts appear in the repo: `lib/api.ts` fallback (`...-backend-t12.vercel.app`), `scripts/seed-exams.mjs` fallback (`...-backend-seven.vercel.app`), CI deploy env (`https://api.collegepune.tech/api`). For Delhi: one env var, **no hard-coded fallback** (fail loudly).
- `admin/exams/page.tsx` has a bug: fallback written as `'${BACKEND_API_URL}'` inside single quotes (literal string, not interpolated). Only bites if the env var is missing.

### 1.2 Admin login flow and token storage
- `/admin/login` (`app/admin/login/page.tsx`): form email+password -> `adminLogin()` in `lib/db.ts` -> `POST /auth/login` body `{email, password}`.
- Success test: `result.success && result.token`. Stores `localStorage.adminToken = token` and `localStorage.adminData = JSON.stringify(result.admin || {email})`. Then `router.push("/admin/dashboard")`.
- Expected response: `{ success, token, admin:{name,email,...}, message? }`. Token lifetime is 7 days (per comment in `lib/api.ts`).
- Login page reads `?expired=1` and shows a toast "Your session expired".
- Logout: layout removes both keys, toast, `router.push("/admin/login")`. No server-side logout call.
- Token is in **localStorage** (XSS-readable, not httpOnly cookie). There is no refresh token, no "me" revalidation on load (`getAdminMe` -> `GET /auth/me` exists in db.ts but is never called).

### 1.3 Agent login flow and token storage (separate identity)
- `/agent/login` -> `agentLogin()` in `lib/agent-auth.ts` -> `POST /agents/login` `{email,password}`; response `{success, token, data|agent}`.
- Storage: `localStorage.agentToken`, `localStorage.agentData` (full agent object incl. `role`, `customPermissions`).
- `/agent/profile` re-fetches `GET /agents/me/profile` and overwrites `agentData`. Nothing else refreshes it, so **permission changes made by admin do not reach an already-logged-in agent until they open Profile or re-login** (UI-side only; backend presumably enforces).
- Admin and agent sessions are independent (different keys, different layouts). Agent tokens are never accepted by admin pages and vice versa by design.

### 1.4 Route protection
- **No Next.js middleware.** Protection is purely client-side in the two layouts:
  - `admin/layout.tsx`: `useEffect` -> if no `adminToken` and path != `/admin/login` -> `router.push("/admin/login")`. Only checks token **presence** (no expiry parse, no role). Renders a spinner until the effect ran. Login route is whitelisted by pathname.
  - `agent/layout.tsx`: requires both `agentToken` and `agentData`; otherwise `/agent/login`. Sidebar items filtered by `hasAnyPermission(agent, perms)`.
- Individual pages additionally redo `if (!token) router.push("/admin/login")` (courses, colleges/[id], agent add/edit pages).
- Agent pages are **not permission-guarded at route level**: a `lead_manager` can type `/agent/colleges/add` and see the form (buttons are hidden with `hasPermission` on list pages only). Backend must enforce. Rebuild with Next middleware (cookie) + per-route permission guard.
- Sidebar pending-approval badge: `admin/layout.tsx` calls `GET /colleges/pending/approvals` and `GET /blogs/pending/approvals` and sums `.total` (**exams are not counted**, although Approvals page has an Exams tab).

### 1.5 HTTP clients (there are 4 styles, inconsistent)
| Style | Where | Behaviour |
|---|---|---|
| `lib/api.ts -> apiFetch(path, init)` | courses add/edit, testimonials/hero/videos/guides toggles+deletes, college-lead-api, online/* toggles, layout badge | Adds `Authorization: Bearer adminToken` + JSON content-type; throws `ApiError(message,status)` on non-OK or `success:false`; **401 => clears `adminToken`/`adminData`, redirects to `/admin/login?expired=1&next=<path>`**. (`next` is written but never read by the login page.) |
| `lib/db.ts -> apiFetch` (private) + ~45 named helpers | dashboard, colleges list, exams list/add/edit, blogs, reviews, alumni, leads stats, approvals, site banners | Same name, different function: adds token, throws `Error(message)` on `!res.ok` only, **no 401 handling, ignores `success:false` with HTTP 200**. |
| Raw `fetch` with inline headers | ~35 pages (colleges add/edit/bulk, leads, qna, agents, hero list, videos, uploads...) | Reads `data.success`, shows `data.message` toast; 401 not handled (silent "Failed to load"). |
| `agentFetch` in `lib/agent-auth.ts` | agent list/dashboard/leads/profile pages | Token from `agentToken`; throws `Error(data.message)` on `!res.ok \|\| !data.success`; no 401 handling. Agent add/edit pages use raw fetch. |

### 1.6 Response envelope assumed by the UI
- Standard: `{ success: boolean, data: T | T[], message?: string, total?, page?, totalPages? }`.
- Lists: `result.data`, `result.total`; colleges also `page`, `totalPages`. Agent leads additionally `pipelineStats: [{_id, count}]`.
- Bulk (courses, exams): `{success, message, data:{created:number, failed:[{name|title, reason}]}}`.
- Bulk (online): `{success, created, failed (number), results:[{name/slug, ok, error}]}` (top-level, not under `data`).
- Student applications overview: `{success, data:[{_id:{slug,name}, total, interested, applied, admitted, enrolled}], statusTotals:[{_id,count}]}`.
- Upload: `{success, url}`; signature: see 1.8 (**two incompatible shapes in use**).

### 1.7 Error / toast handling
- `react-hot-toast` everywhere; each layout mounts its own `<Toaster position="top-right">` (dark `#333` theme in layouts; several pages also mount a second `<Toaster>` -> duplicate toasts possible).
- Pattern: `toast.error(data.message || "Failed ...")`; network errors -> generic "Network error". `confirm()` native dialogs for destructive actions. Success toast + `router.push(list)` after a delay (1-1.5 s `setTimeout`).
- Only `lib/api.ts` surfaces real server messages consistently; older pages show generic text.

### 1.8 Image / file upload flow (Cloudinary via backend)
Three mechanisms, all authenticated with the admin (or agent) bearer token:
1. **JSON base64 image** - `POST /upload` body `{image: dataUri, folder, filename}` -> `{success, url}`. Browser first compresses with canvas: logo max width 200 px / cover 1200 px / banners 1200 / blog cover 1200 (JPEG q 0.7-0.85). Folders used: `collegepune/colleges/<collegeName>/logo|cover|brochure`, `collegepune/blogs`, `collegepune/misc`. Used by: colleges add/edit (admin+agent), college-images, BlogImageUploader.
2. **JSON base64 file (PDF)** - `POST /upload/file` `{file: dataUri, folder, filename}` -> `{success,url}`. Brochure PDFs on college forms (checked `file.type === application/pdf`).
3. **multipart FormData** - `POST /upload` with fields `image` (File) + `folder` -> `{success,url}`. Used by online forms/settings/OnlineCrud and video thumbnails (so the backend accepts both JSON and multipart on the same route).
4. **Signed direct-to-Cloudinary upload** for large files (videos, online brochures): `GET /upload/signature?folder=...&resource_type=video|raw` then XHR POST to Cloudinary with progress. **Contract mismatch inside the panel**: `admin/videos` reads `sig.data.{uploadUrl, apiKey, timestamp, signature, folder}`; `online/universities/_UniversityForm` reads top-level `sig.{apiKey, timestamp, signature, folder, cloudName}` and builds the URL itself. One of the two is wrong or the backend returns both shapes - Delhi backend must return both or the UI must be unified.
- **Not Cloudinary (legacy base64 stored in DB)**: Hero slides (`image_base64` + `image_filename`), Exam edit page (`image_base64`, 800 px), college legacy `logo_base64`/`image_base64` fallback (read only). Do not port these; use `/upload` everywhere.
- Max size checks: blog cover 10 MB (client); others none.

### 1.9 ISR / cache revalidation (`lib/revalidate.ts` + `app/api/revalidate/route.ts`)
- Browser calls own route `POST /api/revalidate?scope=blog&slug=<slug>` or `?scope=testimonials` (fire-and-forget, errors swallowed).
- Route handler forwards to `${FRONTEND_URL}/api/revalidate?secret=<REVALIDATE_SECRET>&scope=&slug=&path=` (forwards only `scope`, `slug`, `path`). `FRONTEND_URL` = env `FRONTEND_URL` || `NEXT_PUBLIC_FRONTEND_URL` || `"https://collegepune.com"`. Secret = env `REVALIDATE_SECRET` with a **hard-coded fallback string in source** (remove; make env mandatory).
- Hooked only for: **blogs** (create, update, delete, status change, bulk upload, approvals approve/reject) and **testimonials** (seed, save, toggle, delete). Colleges, exams, courses, guides, hero, banners, videos, online content, site banners do **not** revalidate - the public site relies on its own TTL for those. Delhi decision: either wrap every write in `revalidate(scope, slug)` or let backend call the frontend webhook itself (cleaner).
- Frontend contract to implement in Delhi site: `POST /api/revalidate?secret&scope=blog|testimonials&slug&path`.

### 1.10 Lead export (`lib/exportLeads.ts`)
- Pure-client CSV (deliberately not xlsx - security advisory on `xlsx` package). API: `toCSV(rows, columns: ExportColumn<T>[])`, `downloadCSV(filename, csv)`, `textCell(raw)`, `ExportColumn<T> = {header, value:(row)=>string}`.
- Excel hygiene: UTF-8 BOM, CRLF, always-quoted cells, formula-injection guard (prefix `'` for cells starting `= + - @ \t \r`), phone as `="9876543210"` text cell.
- Admin Leads page export: refetch `GET /leads` with `limit=10000` and same filters (status, source, priority, startDate, endDate), then client-side search filter, then CSV with 19 columns: Booking ID, Name, Phone, Email, Stream, Course, College Interest, Source (label), Source Page, Status, Pipeline, Priority, Assigned To, Follow-ups (count), Message, UTM Source/Medium/Campaign, Created At (en-IN). Filename `collegepune-leads_<start>_to_<end>|all-time>.csv` (rename for Delhi).
- No export on agent leads, students, reviews, QnA.

### 1.11 Preview pages
- Only one: `/admin/colleges/preview/[slug]` (563 lines). It is a hand-built mini public page (tabs Overview, Courses & Fees, Admission, Placements, Cutoffs, Rankings, Scholarships, Facilities, Alumni, FAQs). Calls **unauthenticated** `GET /colleges/:slug` and calls `notFound()` unless `status === 'published'` -> **cannot preview a draft**, which is the whole point of a preview. Reads legacy `image_base64`/`logo_base64` so new colleges show no images. **Nothing links to it** (orphan). Drop; replace with "open on website" links + frontend draft-preview token.
- "View on site" links exist in lists: colleges (relative `/colleges/<slug>` -> **broken**, no such admin route; edit page uses absolute `https://collegepune.com/colleges/<slug>`), courses (`.../courses/<slug>`), blogs (`.../blog/<slug>`), reviews (`.../colleges/<slug>`), agent lists use a *different* host `college-dummy-frontend-kqqx.vercel.app`, college-headers uses `NEXT_PUBLIC_SITE_URL` || `college-pune-frontend-website.vercel.app`. All must come from one `SITE_URL` env.

### 1.12 UI infrastructure
- Tailwind with orange palette override, Inter font (Google Fonts, loaded twice: `<link>` in layout and `@import` in globals.css). `globals.css` (456 lines) defines utility classes used by about half the pages: `.admin-card/.admin-input/.admin-select/.admin-textarea/.admin-table/.btn(-primary|-secondary|-danger|-success|-sm|-icon)/.badge(-success|-warning|-danger|-info|-gray)/.page-header/.page-title/.filter-bar/.spinner/.loading-center`. The other half uses inline Tailwind (`border-gray-200 rounded-lg ...`). Two design dialects.
- Sidebar: fixed 260 px, mobile drawer, nested "Online" group. 24 nav entries (see 2.1).
- Branding strings: "CollegePune", "Admin Panel", `GraduationCap` logo, orange gradient.
- No pagination component (except Students). Search is either server `search=` param (colleges, courses, blogs, exams, qna, college-lead-api) or client-side filter (leads).

---

## 2. Page map

Legend: **Auth** = A (admin token) / G (agent token, permission-gated) / P (public). **API** = `lib/db` helper unless inline.

### 2.1 Navigation (admin sidebar, in order)
Dashboard, Approvals (badge), Colleges, Banners (`/admin/college-images`), Courses, **Online** (Universities, Courses, Certifications, How It Works, Testimonials, FAQs, Page Settings), Exams, Blogs, Reviews, Q&A, Alumni, Leads, College Lead API, Students, Student Applications, Announcements, Agents, Testimonials, Hero Slides, Experience Videos, Guide Pages, College Header Content.
Not in nav (reachable only by URL): `/admin/posters`, `/admin/qa`, `/admin/settings` (stubs), `/admin/colleges/preview/[slug]`.

### 2.2 Admin pages

| # | Route | Purpose | UI sections | Endpoints (method path) | Notes |
|---|---|---|---|---|---|
| 1 | `/` | redirect | none | - | client `router.push("/admin/login")` |
| 2 | `/admin/login` | admin sign-in | email, password (show/hide), expired-session toast | `POST /auth/login` | see 1.2 |
| 3 | `/admin/dashboard` | KPI overview | 9 stat cards (Total/Published/Draft/Archived colleges, Courses, Exams, Blogs, Pending Reviews, Leads); by-city and by-stream distribution bars | `GET /colleges/stats` -> `{total,published,draft,archived,byCity:[{_id,count}],byStream:[{_id,count}]}`; `GET /leads/stats/dashboard` (reads `total` or `totalLeads`); `GET /courses`; `GET /blogs?status=all`; `GET /reviews?status=pending`; `GET /exams` (counts = `.total`) | `Promise.allSettled` so one failure doesn't blank page. Fetches full lists only to read `total` - replace with a single `/admin/stats`. Pending-college/exam counts not shown. |
| 3 | `/admin/approvals` | approve/reject agent-submitted content | tabs Colleges / Blogs / Exams with count chips; cards with name, submitter, date, "Review" link to edit page; Approve button; Reject modal with required reason | `GET /colleges/pending/approvals`, `GET /blogs/pending/approvals`, `GET /exams/pending/approvals`; `PATCH /colleges/:id/approve`; `PATCH /colleges/:id/reject {reason}`; `PATCH /blogs/:id/status {status:'approved'\|'rejected', reason?}`; `PATCH /exams/:id/status {approvalStatus:'approved'\|'rejected', reason?}` | Note three different payload shapes for the same concept. Blog approve/reject triggers `revalidateBlogs()`. Pending-list response is `{data, total}`. |
| 4 | `/admin/colleges` | college list/moderation | search box, status filter (all/draft/published/archived), table: Name+slug, City, Stream, Status, Featured toggle, Recommended toggle, Actions (inline status select, Edit, View on site, Archive); 3 count tiles (published/draft/featured) | `GET /colleges?limit=100&status&search`; `PUT /colleges/:id {status}`; `DELETE /colleges/:id` (soft archive); `PATCH /colleges/:id/featured {isFeatured}`; `PATCH /colleges/:id/recommended {isRecommended}` | **No pagination: hard `limit=100`**, tiles computed from the loaded 100. Refetch fires on every keystroke (`search` in effect deps). `city`, `stream` filters exist in helper but UI doesn't expose them. Status values in UI: draft/published/archived (agent flow adds `pending_approval`, `rejected`). |
| 5 | `/admin/colleges/add` | create college (801 lines) | Collapsible sections: Basic Info; Images & Brochure (logo, cover, brochure PDF); Description; Highlights & Quick Info (highlights, accreditations, quick_info); Courses & Fees (courses_fees rows, specializations chips, entrance_exams chips); Admission Process (+entrance_exams_accepted); Placement (placement_stats, placement_by_sector, top_recruiters); Cutoffs; Rankings; Scholarships; Facilities & Hostel; Alumni; Faculty (with photo upload); Gallery (photo upload, category); News; Internship; How to Reach; FAQs; Contact; SEO; Publish (status) | `POST /colleges`; uploads `POST /upload`, `POST /upload/file` | Required client-side: name, city, about. Full field list in section 4.1. On success toast + redirect after 1.5 s. Not wired to revalidate. |
| 6 | `/admin/colleges/[id]` | edit college (1086 lines) | Same sections as add, plus Featured/Recommended checkboxes and "View on website" link | `GET /colleges/id/:id`; `PUT /colleges/:id`; uploads | Sends the whole object back (`...form`) so unknown server fields round-trip. Loads legacy `*_base64` previews. Validation same 3 fields. |
| 7 | `/admin/colleges/bulk-upload` | JSON bulk create (570 lines) | file picker / paste JSON, status selector (draft/published), list of parsed colleges with full per-college preview (collapsible), remove row, upload-all with progress toasts | **Sequential `POST /colleges` per row** | see 3.1 |
| 8 | `/admin/colleges/preview/[slug]` | pseudo-preview | tabs (see 1.11) | `GET /colleges/:slug` (public) | **Orphan, partly broken** |
| 9 | `/admin/college-images` | "Banners": per-college sidebar banners + site-wide banners (594 lines) | Section A: site banners `home_after_courses`, `home_after_faq` (homepage rows), `detail_1..3` (course/exam/blog sidebar); Section B: searchable college list with 3 banner slots each (slider of `{url,link?}`), bulk-apply one banner set to many colleges | `GET /site-banners` -> `{data:{slot:[{url,link}]}}`; `PUT /site-banners/:slot {banners:[{url,link?}]}`; `GET /colleges?limit=500`; `PUT /colleges/:id {sidebar_banners_1\|2\|3: [{url,link?}]}`; `POST /upload` | Legacy fallback `sidebar_image_1/2` migrated on save. Draft/Save-button for site slots; instant save per college row. |
| 10 | `/admin/courses` | course list | search (Enter key), Level filter (12 values), Stream filter (14 values), Status (published/draft), stats strip, table Course/Level/Stream/Duration/Fees/Status select/Actions (Edit, View on site, Delete) | `GET /courses?limit=200&level&stream&status&search`; `GET /courses/stats/overview`; `PATCH /courses/:id/status {status}`; `DELETE /courses/:id` | No pagination. Note `lib/db.getAllCourses` uses a `category` param that no page uses (unused helpers). |
| 11 | `/admin/courses/add` | create course | Basic (name, fullName, shortName, slug, level, stream, specialization, mode, duration, totalSemesters, status), content (description, about, overview), highlights[], eligibility, admission steps + entranceExams + applicationMode, fees, avgSalary, careerOptions/topRecruiters/jobRoles[], skills/specializations/subjects/syllabus[], topColleges[], pros/cons/faqs[], SEO | `POST /courses` via `apiFetch` | Required: name, level, stream, duration, description. Body shape in 4.2. |
| 12 | `/admin/courses/[id]` | edit course (subset form) | name, fullName, shortName, level, stream, specialization, duration, status, description, about, entranceExams, careerOptions, skills, topRecruiters, fees{min,max}, avgSalary{min,max}, topColleges (searchable picker from published colleges), SEO | `GET /courses/id/:id`; `GET /colleges?status=published&limit=200` (picker); `PUT /courses/:id` | **Edit form omits ~14 fields the add form sets** (mode, totalSemesters, eligibility, admissionProcess, applicationMode, fees.perYear/hostelPerYear/scholarshipAvailable, jobRoles, syllabus, pros, cons, faqs, highlights, subjects, specializations, overview). Safe only if backend `PUT` is a merge; also `fees` is sent as `{min,max}` only, which would wipe `perYear` etc. if backend `$set`s the object. Port as one full form. |
| 13 | `/admin/courses/bulk-upload` | JSON bulk | file/paste, parse + count, sample JSON download, result panel (created / failed list) | `POST /courses/bulk {courses:[...]}` -> `data:{created, failed:[{name,reason}]}` | single request, server-side validation; see 3.2 |
| 14 | `/admin/exams` | exam list | search (submit), Status filter (pending/approved/rejected), Type filter (National/State/University), table Name/Type/Category/Exam Date/Status select (draft/published)/Actions (Edit, Delete); "N total" | `GET /exams?status&type&search` (**no limit**); `PATCH /exams/:id/status {status}`; `DELETE /exams/:id` | **Filter/row mismatch**: filter options are approval values but sends them as `status`, while the row select edits publish `status` (draft/published). **No `limit` -> backend default (blogs doc says 25).** `examDate` column is legacy (real data has `importantDates[]`) -> mostly "-". |
| 15 | `/admin/exams/add` | create exam | Basic; Conducting body & contact; Overview (+highlights, yearWiseStats); Important Dates (+applicationFees, documents); Eligibility (+reservation); Pattern & Exam day (patternSections, negative marking, calculator, tips, allowed/prohibited); Syllabus (subject + topics text); Result & Cutoffs; Counselling; Accepting Colleges; Preparation (timeline, tips, books, coachings); Career; Exam centers; News; FAQs; SEO; Publish status | `POST /exams` via `createExam` | Required: name, type, category. Uses shared `components/ExamFormFields`. Payload nests flat form fields into `eligibility{}`, `resultInfo{}`, `careerProspects{}`; maps `syllabusTopics[].topicsText` -> `topics[]`; auto-numbers `counsellingProcess[].step`. |
| 16 | `/admin/exams/[id]` | edit exam | same form + `slug`, + legacy `image_base64` uploader | `GET /exams/id/:id`; `PUT /exams/:id` | `image_base64` is base64 in the doc (not Cloudinary). |
| 17 | `/admin/exams/bulk-upload` | JSON bulk | paste/file, sample (MHT-CET), parse errors, status selector (draft/published, default published), per-exam preview, results panel | `POST /exams/bulk {exams:[{...e, status}]}` -> `data:{created?, failed:[]}`; the repo's `scripts/seed-exams.mjs` hits the same endpoint with a Bearer token (+ dedupe by slug/name via `GET /exams?limit=500`) | see 3.3 |
| 18 | `/admin/blogs` | blog list | search (submit), Status (pending/approved/rejected), Category (Admission, Exam, College, Career, Scholarship, News), table Title+slug/Category/Author/Created/Status select/Actions (Edit, Delete, View on site) | `GET /blogs?status=<x or 'all'>&category&search&limit=200`; `PATCH /blogs/:id/status {status}`; `DELETE /blogs/:id`; `revalidateBlogs()` after writes | Status filter sends `status`, row reads `approvalStatus` (contract mismatch). **Category list here != add-form list** (see 4.4). |
| 19 | `/admin/blogs/add` | create blog | Details (title, category, author default "CollegePune Editorial", read time select 3-15 min, excerpt), cover image (`BlogImageUploader`), HTML content textarea (18 rows, raw HTML), tags (chips), Edit/Preview toggle | `POST /blogs`; `POST /upload`; revalidate | Required: title, category, excerpt, content. Empty strings are deleted from payload. Admin-created blogs presumably default to approved. |
| 20 | `/admin/blogs/[id]` | edit blog | same | `GET /blogs/id/:id`; `PUT /blogs/:id`; revalidate | Reads both `readTime`/`read_time`, `coverImage`/`image_url`, `content`/`body` (legacy aliases). |
| 21 | `/admin/blogs/bulk-upload` | JSON bulk | file/paste, download sample, result card (created, failed list) | **Sequential `POST /blogs`** with `approvalStatus: blog.approvalStatus || "approved"`; `revalidateBlogs()` once at end | sample uses `read_time` and categories College/Exam (do not match form) |
| 22 | `/admin/reviews` | review moderation | status pills (pending default / approved / rejected / all), cards: avatar initial, userName, userEmail, date, stars, course/year, title, comment (3-line clamp), pros/cons, college name+link, Approve/Reject/Delete | `GET /reviews?status`; `PATCH /reviews/:id/status {status}`; `DELETE /reviews/:id` | Reads `approvalStatus \|\| status`, `collegeName \|\| collegeId.name`, `collegeSlug`. No review create/edit, no admin reply. |
| 23 | `/admin/qna` | Q&A management | stats strip (total/pending/approved/unanswered), filters status/stream/search, list with Answer, Approve/Reject, Edit, Delete; Add-Q&A modal (question, answer, askedBy, college, stream, isAlumni, verified, helpful) | `GET /qna?admin=true&limit=100&status&stream&search`; `GET /qna/stats` -> `{total,pending,approved,unanswered}`; `PATCH /qna/:id/status {status, answer, answeredBy:'Admin'}`; `PUT /qna/:id` (whole object); `DELETE /qna/:id`; `POST /qna/bulk {qnas:[{...form, approvalStatus:'approved'}]}` | Uses the bulk endpoint to create a single Q&A. Stream list hard-coded. Search only on Enter. |
| 24 | `/admin/alumni` | alumni moderation | status filter (pending default), cards, Approve/Reject/Delete | `GET /alumni?status`; `PATCH /alumni/:id/status`; `DELETE /alumni/:id` | read-only moderation, no create |
| 25 | `/admin/leads` | lead CRM (904 lines) | stats strip; status chips; date-range presets (All, Today, Yesterday, Last 7, Last 30, This month, Custom); filter drawer (source, priority); search; table with checkbox select, Booking ID, Name, Phone, Source badge, Assigned To, Pipeline badge, Priority select, Status, Date, Actions (View, Confirm, Complete, Cancel); detail drawer (all lead fields, notes, follow-ups, status buttons, priority); bulk "Assign to sales person" modal; Export CSV | `GET /leads?limit=200&status&source&priority&startDate&endDate`; `GET /leads/:id`; `PUT /leads/:id/status {status, note?}` and `{priority}` (same route for both); `GET /leads/stats/dashboard`; `GET /leads/managers` -> `[{_id,name,email}]`; `POST /leads/bulk/assign {leadIds[], agentId}` | **No pagination** (200 rows then client-side `search` over name/phone/email/bookingRef). Dates sent as local `YYYY-MM-DD`; backend appends `T23:59:59` to end. Status enum (admin): pending, confirmed, completed, cancelled, rescheduled, spam. Pipeline enum (agent-owned): new, contacted, interested, followup_scheduled, converted, lost. Priority: urgent/high/medium/low. 24 `source` values (see 4.5) with labels/colours hard-coded. Source filter options are built from loaded rows only. No lead create/delete/edit. |
| 26 | `/admin/college-lead-api` | per-college lead API/webhook integrations | overview tiles (connected, active keys, CRM push on, delivered 24h, failed 24h), search (debounced 300 ms) + status filter (all/active/inactive/webhook_on/webhook_off), table (college, key copy, toggle, stats, last error), "New Integration" modal (college picker, contact person/email/phone) | `GET /college-lead-api?status&limit=100&search`; `GET /college-lead-api/overview`; `PATCH /college-lead-api/:id/toggle`; `GET /college-lead-api/available-colleges?search`; `POST /college-lead-api {collegeId, contact:{personName,email,phone}}` | One integration per college. |
| 27 | `/admin/college-lead-api/[id]` | integration detail (766 lines) | Tabs: **CRM Push** (enable, URL, method, auth type none/bearer/header/basic, auth token/basic password write-only, custom headers[], `fieldMap` over 21 canonical fields, timeout, retries, source filter (20 sources), IP allow-list, contact, notes, Send Test); **Credentials** (API key copy, signing secret reveal, regenerate); **Integration Docs** (generated curl + webhook signature sample); **Delivery Log** (all/success/failed, expand payload, retry) | `GET /college-lead-api/:id`; `PUT /college-lead-api/:id`; `DELETE /college-lead-api/:id`; `POST /:id/test`; `POST /:id/reveal` -> `{data:{apiSecret}}`; `POST /:id/regenerate`; `GET /:id/deliveries?status&limit=50`; `POST /college-lead-api/deliveries/:deliveryId/retry` | Secrets are write-only (blank = keep). Docs tab hard-codes header names `X-API-Key`, `X-CollegePune-Key/College/Timestamp/Signature`, public endpoints `GET {API}/college-api/leads`, `.../leads/:id`, `PATCH .../leads/:id/status`, `GET .../deliveries` (those are external-facing, not called by the panel). Source URL sample hard-codes `https://collegepune.com/colleges/<slug>`. Canonical payload fields: lead_id, booking_ref, name, phone, email, stream, course, college_name, college_slug, message, preferred_date, preferred_time, source, source_url, utm_source/medium/campaign/term/content, status, submitted_at. |
| 28 | `/admin/students` | registered students | counters, search (submit), Stream filter, Provider filter (local/google), paginated table (20/page) with detail modal | `GET /students/all?page&limit=20&search&stream&provider` -> `{data,total,totalPages}` | Only paginated screen in the panel. Google/Email counters computed from the **current page only** (misleading). Read-only. Fields: name, email, phone, stream, city, class_level, authProvider (local/google), googleAvatar, isActive, createdAt, lastLogin. |
| 29 | `/admin/student-applications` | applications funnel | status tiles (interested/applied/admitted/enrolled/rejected) + "Applications by College" table | `GET /students/applications/overview` | read-only; displays `_id.name \|\| _id.slug`. Table omits Rejected column. |
| 30 | `/admin/announcements` | broadcast notifications | compose (title, message, type, link, audience all/stream/city/specific, stream, city) + history list with audience label, delete | `GET /notifications`; `POST /notifications` (body = form); `DELETE /notifications/:id` | Types: announcement, deadline, exam, cutoff, result, general. **Hard-coded CITIES (7 Maharashtra cities) and STREAMS.** "Specific student" audience displayed but no picker in form. |
| 31 | `/admin/agents` | staff/agent management (484 lines) | list with role badge, active toggle, edit, change password, delete; create/edit modal (name, email, password(on create), role, isActive, custom role name + permission checkboxes grouped Colleges/Blogs/Courses/Exams/Leads); password modal (min 6) | `GET /agents`; `POST /agents`; `PUT /agents/:id` (also `{isActive}` toggle); `DELETE /agents/:id`; `PUT /agents/:id/password {password}` | 8 roles. Permission catalog in this page includes `college:publish`, `blog:publish`; `ROLE_PERMISSIONS` in `agent-auth.ts` does not -> drift (comment says "keep in sync with backend Agent.js"). Toggle/delete calls ignore errors. |
| 32 | `/admin/testimonials` | homepage student reviews | stats (total/active/hidden), cards, add/edit modal (name, college, course, year, rating, text, initials (auto), colour class, isActive, order), "Seed Defaults" | `GET /testimonials/admin/all`; `POST /testimonials`; `PUT /testimonials/:id`; `DELETE /testimonials/:id`; `POST /testimonials/seed`; + `revalidateTestimonials()` | colour choices are Tailwind classes stored in DB (`bg-orange-500`...). Hook for ISR. |
| 33 | `/admin/hero` | homepage hero slides | list with reorder up/down, visibility toggle, add/edit modal (title, subtitle, image upload, isActive, order) | `GET /hero/admin/all`; `POST /hero`; `PUT /hero/:id` (also `{isActive}` / `{order: order+-1}`); `DELETE /hero/:id` | image stored **base64 in DB** (1400 px, q .82). Reorder = `order +- 1` (not a swap; duplicates possible). Not revalidated. |
| 34 | `/admin/videos` | homepage "Experience" video playlist (439 lines) | list with reorder, toggle; modal: title, subtitle, source upload/youtube, video upload (signed direct to Cloudinary with progress) or YouTube URL (5 URL shapes), thumbnail upload, duration, order, isActive | `GET /experience-videos/admin/all`; `POST/PUT/DELETE /experience-videos[/:id]`; `PUT /experience-videos/reorder {order:[{id,order},{id,order}]}`; `GET /upload/signature?...resource_type=video`; `POST /upload` (multipart thumbnail) | backend accepts YouTube URL and stores `youtubeId` (edit page rebuilds the watch URL from it). |
| 35 | `/admin/guides` | SEO guide pages (629 lines) | stats, list (reorder, toggle, edit, delete), modal editor: slug, category, title, metaTitle, metaDescription, breadcrumbLabel, previewText, isActive, order, stats[{icon,value,label}], filters{stream,type,feesMax,exam,sortBy,keywords[]} (drive the college grid on that guide page), sections[] (types paragraph, heading2, heading3, quickAnswer, bullets, numbered, table with headers + `a \| b` rows); **BulkUploadModal** (JSON; required slug, category, title); auto-opens editor when `?slug=` present | `GET /guides/admin/all`; `POST /guides`; `PUT /guides/:id` (full form and `{isActive}`); `DELETE /guides/:id` | Not revalidated. Hard-coded Pune samples/placeholders. |
| 36 | `/admin/college-headers` | health board for filter-page header content | 6 groups (Stream, College type, NAAC, Location in Pune areas, Entrance exam, Other filters) x entries `{label, slug}` showing present/missing, section count, active, "Create stub", "Edit" (`/admin/guides?slug=`), "View" on site | `GET /guides/admin/all`; `POST /guides` (stub with `category:"other"`) | **Entirely Pune-specific**: 12 Pune localities, `*-colleges-pune` slugs, stub copy "Colleges in Pune 2026". Must mirror frontend `lib/filterToGuideSlug.ts`. It is only a view over `/guides` - merge into Guides. |
| 37-43 | `/admin/online/*` | "Online" (distance/online degree) vertical (see 2.3) | | | |
| 44-46 | `/admin/posters`, `/admin/qa`, `/admin/settings` | **stubs** "Coming soon" | none | none | dead; drop |

Rows 37-43 are placeholders for the 13 online pages (certifications, courses list/add/[id]/bulk, faqs, settings, steps, testimonials, universities list/add/[id]/bulk), detailed in 2.3.

### 2.3 Online module (`/admin/online/*`, 13 pages incl. add/edit/bulk)
All use `localStorage.adminToken`. Content is public via the frontend "Online" landing page.

| Route | Purpose | Endpoints | Fields / behaviour |
|---|---|---|---|
| `/admin/online/universities` | list | `GET /online/universities/admin/all`; `GET /online/courses/admin/all` (for program counts); `PUT /online/universities/:id {status}` toggle; `PUT {order}` swap pair via `Promise.all`; `DELETE` | status draft/published, order arrows, "Bulk upload" link |
| `/admin/online/universities/add` and `/[id]` (shared `_UniversityForm`) | tabbed form (Basic, Credentials, Fees, Programs, Content, Admission, Media, Extras, SEO) | `GET /online/universities/admin/:id`; `POST /online/universities`; `PUT /online/universities/:id`; `GET /online/courses/admin/all` (program picker); `POST /upload` (multipart), signed raw upload for brochure | name*, slug (slugified), short_name, logo_url, banner_url, city, state, **is_pune**, established_year, university_type, naac_grade, nirf_rank, ugc_deb_entitled, approvals[], rating, review_count, fees_min/max (recomputed server-side from programs), emi_available, **programs[]** `{course_slug, course_name, specialisation, level, duration, eligibility, total_fees, fees_per_semester, emi_from, order, isActive}`, about, why_choose, lms_details, exam_pattern, placement_support, admission_process[], sample_certificate_url, brochure_url, highlights[], faqs[], high_in_demand, is_featured, order, status, meta_title, meta_desc, seo_keywords (comma string -> array) |
| `/admin/online/universities/bulk-upload` | JSON upsert by slug | `POST /online/universities/bulk` (array body) | via `EntityBulkUpload` |
| `/admin/online/courses` | list | `GET /online/courses/admin/all`; `PUT {isActive}`/`{order}`; `DELETE` | |
| `/admin/online/courses/add` and `/[id]` (shared `_CourseForm`) | 12-tab form (Basic, Media, Content, Eligibility, Admission, Fees, Career, Academics, Compare, Universities, Extras, SEO) | `GET /online/courses/admin/:id`; `POST /online/courses`; `PUT /online/courses/:id`; `POST /upload` | ~100 snake_case fields; "line fields" (one-per-line textareas <-> string arrays): approval, career_options, top_recruiters, industries, subjects, skills, higher_studies, entrance_exams, documents_required, intake_sessions, pros, cons, tags, related_courses, eligibility_required_subjects; nested `eligibility_detail` is flattened to `eligibility_*` in the form and re-nested on save; number-coerced fields list in the file |
| `/admin/online/courses/bulk-upload` | JSON upsert by slug | `POST /online/courses/bulk` | sample shows the entire schema (see file); `fieldNotes` table of 30 fields |
| `/admin/online/certifications`, `/faqs`, `/steps`, `/testimonials` | generic CRUD via `OnlineCrud` | `GET /online/content/:resource/admin/all`; `POST /online/content/:resource`; `PUT .../:id`; `DELETE .../:id`; `POST /online/content/:resource/bulk` | Field defs: certifications {title, slug, provider, category, level, duration, mode, fees, image_url, enroll_url, description, is_featured, order, isActive}; faqs {question, answer, is_open, order, isActive}; steps {title, description, points[] (one per line), image_url, order, isActive}; testimonials {name, quote, course, university, city, image_url, rating, order, isActive}. Reorder swaps `order`. |
| `/admin/online/settings` | singleton page content for the Online landing (tabs Hero, Proof, Ticker, Sections, Stats Band, CTA, Sticky Bar) | `GET /online/settings` (public, no auth); `PUT /online/settings` | kicker_left/right, heading_line1/italic/underline, rotating_words[], lead, search_placeholder, primary_cta_label, collage_images[], hero_image_url, chip1/2_value+label, proof_avatars[], proof_title/subtitle, ticker_items[], band_heading/text/image_url/cta label+href, stats[{label,value,...}], quick_chips[{label,...}], per-section eyebrow/heading/text, cta_*, sticky_* |

### 2.4 Agent pages (`/agent/*`, token `agentToken`, permission-driven nav)

Roles (`lib/agent-auth.ts`): college_manager, sales_person, blog_manager, content_manager, lead_manager, full_access, super_admin (`*`), custom (`customPermissions`). Permission strings: `college|blog|course|exam:create|read|update|delete`, `lead:read|update|assign|followup` (+`college:publish`, `blog:publish` in admin catalog only). Nav gating: Colleges [college:create/read/update], Exams [exam:*], Blogs [blog:*], Leads [lead:read/update/followup]; Dashboard and Profile always.

| Route | Purpose | UI | Endpoints | Notes |
|---|---|---|---|---|
| `/agent/login` | sign-in | email/password, "Agent Portal Login" | `POST /agents/login` | stores token + agent |
| `/agent/dashboard` | home | role-coloured welcome hero, quick actions (permission-gated), stat cards (total/approved/pending for blogs, colleges, exams; leads total/active/converted), "recent" lists (5 each) | `GET /blogs/agent/my-blogs`, `GET /agent/colleges`, `GET /agent/exams`, `GET /leads/my/leads` (each only if permitted, errors -> empty) | Counts are computed client-side from full lists. Status semantics: blogs and exams `approvalStatus` (pending/approved/rejected); colleges `status` (`draft`, `pending_approval`, `published`, `rejected`). **Dead links: quick actions point at `/agent/colleges/new` and `/agent/blogs/new` (routes are `/add` and a modal) -> 404.** |
| `/agent/colleges` | my colleges | table College/Stream/Status badge (published, pending_approval, rejected, draft)/Actions (Edit, View on site), rejection reason display, Bulk Upload modal, Add button | `GET /agent/colleges`; modal does **sequential** `POST /agent/colleges` (numeric coercion of 6 fields) | Public link host is a different Vercel domain than admin (see 1.11). |
| `/agent/colleges/add` | full college form (727 lines, a copy of admin form) | same sections as admin + "Load from JSON" import + **two buttons: Save Draft / Submit for Approval** | `POST /agent/colleges` with `submitForApproval: boolean`; uploads `POST /upload`, `/upload/file` with `agentToken` | uses `agentToken` for upload (backend must allow agent tokens on `/upload`). Server returns `message` used in toast. |
| `/agent/colleges/[id]` | edit own college (670 lines) | same form, status banner, rejection reason | `GET /agent/colleges/:id`; `PUT /agent/colleges/:id` (`submitForApproval`) | edits to a published college go back to pending ("New & edited entries need admin approval"). |
| `/agent/colleges/bulk-upload` | alternative bulk page | paste/file JSON | `POST /agent/colleges/bulk-upload {colleges:[...]}` | **Orphan** (list uses modal instead); different endpoint than the modal path. Drop or keep one. |
| `/agent/exams` | my exams | table Exam/Type+Category/Status (approvalStatus; approved shown as "Published")/rejectionReason/Edit; Bulk modal | `GET /agent/exams`; modal sequential `POST /agent/exams` | required fields in modal: name, type, category |
| `/agent/exams/add` | full exam form (478 lines, inline copy of ExamFormFields) | same as admin form | `POST /agent/exams` | empty strings are stripped from payload |
| `/agent/exams/[id]` | edit (585 lines) | status + rejection banner | `GET /agent/exams/:id`; `PUT /agent/exams/:id` ("updated and resubmitted for approval") | |
| `/agent/blogs` | my blogs, **inline modal form** (title, category from 6, excerpt, content (HTML), readTime, coverImage URL text) + Bulk modal | `GET /blogs/agent/my-blogs`; `POST /blogs/agent/create`; `PUT /blogs/agent/:id` ("submitted for re-approval") | cover image is a plain URL text field here (no uploader); no tags/author |
| `/agent/blogs/add` | standalone add form | `POST /blogs/agent/create` | **Orphan** (nothing links to it); has `tags` comma string and `author` |
| `/agent/leads` | assigned leads pipeline (351 lines) | 4 stat boxes (total, active, converted + conversion %, lost), pipeline stage chips with counts (filter), search, table/cards with "Move to <stage>" select, detail panel with follow-up list + add follow-up (needs `lead:followup`; stage change needs `lead:update`) | `GET /leads/my/leads?pipelineStatus&search` -> `{data, pipelineStats:[{_id,count}]}`; `PUT /leads/:id/pipeline {pipelineStatus}`; `POST /leads/:id/followup {note}` | after adding a follow-up it re-fetches *all* `my/leads` just to find the one lead (no `GET /leads/:id` for agents). Search runs only when stage chip changes or Refresh (not on keypress). |
| `/agent/profile` | my profile | role card, email, join date, permission chips, stats (`agent.stats`) | `GET /agents/me/profile` | refreshes cached `agentData` |

---

## 3. Bulk-upload formats and validation

No CSV bulk import exists anywhere. **All bulk uploads are JSON** (array or single object; single object is wrapped). The only CSV in the product is the lead export (1.10).

### 3.1 Colleges (admin) - `/admin/colleges/bulk-upload`
- Input: file (`FileReader`) or textarea; parsed live; invalid JSON -> toast / empty list.
- Required (client): `name`, `city`, `about`. A status selector (draft|published, default draft) overrides `status` of every row.
- Pre-processing per row: defaults `rating=4.0`, `review_count=0`; deletes null/""/undefined for `established, nirf_rank, total_students, faculty_count, fees_min, fees_max, avg_placement, highest_pkg`; forces these to arrays if not arrays: `highlights, accreditations, quick_info, courses_fees, admission_process, placement_stats, placement_by_sector, cutoffs, rankings, scholarships, facilities, alumni, faqs, specializations, entrance_exams, ...` (truncated list in source includes `top_recruiters`).
- Transport: **one `POST /colleges` per row, sequential**, per-row success/failure toasts, `console.table` of errors; redirects to list only if 0 failures. No transaction, no dedupe, no resume. (Agent modal does the same via `/agent/colleges`.)
- Schema documented only by TS interface `CollegeData` (see 4.1); preview renders every section.

### 3.2 Courses - `/admin/courses/bulk-upload`
- Sample JSON provided (B.Tech CSE: name, fullName, shortName, level, stream, specialization, mode, duration, totalSemesters, status, description, overview, about, highlights[{title,value}], eligibility{minPercentage, requiredSubjects[], graduationRequired, workExperienceYears, ageLimit, details}, entranceExams[], applicationMode, admissionProcess[{step,title,description}], fees{min,max,perYear,hostelPerYear,scholarshipAvailable}, avgSalary{min,max}, careerOptions[], topRecruiters[], jobRoles[{title,avgSalary,description}], skills[], specializations[], subjects[], syllabus[{yearOrSemester, subjects[]}], topColleges[{name,slug,fees,rating}], pros[], cons[], faqs[{question,answer}], meta_title, meta_desc, seo_keywords[]).
- No client validation. One request `POST /courses/bulk {courses}`; result panel shows `created` and `failed[{name, reason}]` (server-side validation: must define required = name, level, stream, duration, description per add form).

### 3.3 Exams - `/admin/exams/bulk-upload`
- Sample = full MHT-CET object (~60 fields; see `types` section 4.3). Status selector draft|published (default published). Sent as `POST /exams/bulk {exams:[{...e, status}]}`; response `data` rendered with `failed[]`. No client-side required check (only `name`, `type`, `category` implied by form). Samples carry `approvalStatus: "approved"` so admin uploads skip approval.
- `data/exams/missing-exams-2026.json`: seed array of 15 exams (BVP CET, COMEDK UGET, GUJCET, AP EAPCET, TG EAPCET, KCET, KEAM, CG PET, BCECE, CUSAT CAT, IIITH UGEE, PERA CET, SAAT, IMU CET, JCECE), keys: category, streams[], examMode, duration, languages[], examFrequency, status, approvalStatus, conductingBody, applicationMode, documentsRequired[], allowedItems[], ... + slug. `scripts/seed-exams.mjs [file] [--dry]` uses `ADMIN_TOKEN` env, dedupes against `GET /exams?limit=500` by slug/name (lowercase), then `POST /exams/bulk` with `status:"published"`. (Delhi needs its own list: DU/CUET, JEE Main, IPU CET, DTU/NSUT, etc.)

### 3.4 Blogs - `/admin/blogs/bulk-upload`
- Required (documented in UI): `title`, `category`, `excerpt`, `content`; optional `author`, `read_time`, `tags[]`, `approvalStatus` (defaults to **approved** -> goes live). Sequential `POST /blogs`; ISR revalidate once at the end; result card created / failed[{title,reason}].
- Naming inconsistency: sample uses `read_time` while forms use `readTime`.

### 3.5 Agent modals (`components/agent/BulkUploadModal`, identical copy at `components/BulkUploadModal`)
Props: `open`, `onClose`, `onComplete()`, `title`, `itemNoun`, `sampleItem` (template download `<noun>-bulk-template.json`), `requiredFields: string[]` (truthy check per item; skipped rows listed with "Missing: x, y"), `uploadOne(item): Promise` (must throw on failure). Confirm dialog "Submit N for admin approval?"; sequential upload; progress {done, success, fail}; errors list. Used by: agent colleges (required name, city, about), agent exams (name, type, category), agent blogs (title, category, excerpt, content), admin guides (slug, category, title). This is the right abstraction to keep; the other bulk pages should be rebuilt on it.

### 3.6 Online module
`EntityBulkUpload` (props `endpoint, backHref, title, itemName, sample, fieldNotes[{field,note}]`) POSTs the **raw array** (not wrapped) to `/online/courses/bulk` or `/online/universities/bulk`; backend **upserts by slug** (re-upload updates). `OnlineCrud` bulk dialog POSTs raw array to `/online/content/:resource/bulk`. Both return `{success, created, failed, results[]}`.

---

## 4. Data contract (`types/index.ts`) vs what pages actually send

`types/index.ts` (174 lines) exports `College, Course, Exam, Blog, Review, QnA, Alumni, Lead, CollegeStats`. **It is imported by no page** (pages use `any`; each page redeclares local interfaces). It is therefore stale and cannot serve as the contract. Findings:

### 4.1 College (types vs reality)
- types has: slug, name, short_name, city, established, type, stream, naac_grade, nirf_rank, about, address, website, phone, email, fees_min/max, avg_placement, highest_pkg, rating, status, image_url, **logo_base64, image_base64**, review_count, top_recruiters[], entrance_exams[], courses[], specializations[], hostel:boolean, highlights/courses_fees/admission_process/placement_stats/placement_by_sector/cutoffs/rankings/scholarships/facilities/alumni/faqs (all `any[]`), details, placement_year, campus_area, total_students, faculty_count, student_faculty_ratio.
- Pages also send/read (missing from types): `logo_url, image_url, brochure_url`, `affiliation`, `median_placement`, `apply_url`, `meta_title, meta_desc, seo_keywords[]`, `hostel_info{available, hostel_charges, misc_fees, total_fees, refundable_caution_fees}` (the form's `hostel` boolean is *derived*), `how_to_reach{by_air,by_train,by_road}`, `history`, `courses_count` (falls back to `courses_fees.length`), `internship`, `accreditations[{body,grade,valid_till}]`, `quick_info[{label,value}]`, `faculty[{name,designation,department,qualification,specialization,experience,image}]`, `gallery[{image,type,caption}]`, `news[{title,date,link,summary}]`, `entrance_exams_accepted[]`, `isFeatured`, `isRecommended`, `sidebar_banners_1..3[{url,link?}]` (+ legacy `sidebar_image_1/2`), `location` (agent edit only), plus agent-only `submitForApproval`, server-set `rejectionReason`, `status` values `draft|published|archived|pending_approval|rejected`.
- Typed `courses: string[]` is not used; the real field is `courses_fees[]`.
- Row shapes: `courses_fees[] {program, duration, eligibility, selection, total_fees, fees_per_year, course_level, mode_of_study, exam, median_salary, seat_break_up, type_of_university}`; `admission_process[] {step (auto-numbered), title, description}`; `placement_stats[] {program, avg_package, median_package, highest_package, placed_percent, companies}`; `placement_by_sector[] {sector, percentage}`; `cutoffs[] {program, exam, year, general, obc, sc, st, category, overall_percent, qa_percent, dilr_percent, varc_percent}`; `rankings[] {agency, category, rank, year}`; `scholarships[] {name, eligibility, amount, provider}`; `facilities[] {name, description}`; `alumni[] {name, designation, batch}`; `faqs[] {question, answer}`.
- Numeric coercion done in each page (`parseInt`/`parseFloat`, empty -> null). `CollegeStats` lacks `pending_approval/rejected`.
- Slug is generated server-side (no slug field on college add form).

### 4.2 Course
- types: name, slug, category, duration, fees:number, eligibility:string, description, entranceExams[], careerOptions[], skills[], status.
- Real (admin add): `level` (not category), `stream`, `fees:{min,max,perYear,hostelPerYear,scholarshipAvailable}`, `avgSalary:{min,max}`, `eligibility` is an **object** `{minPercentage, requiredSubjects[], graduationRequired, workExperienceYears, ageLimit, details}`, plus fullName, shortName, specialization, mode, totalSemesters, about, overview, highlights[], admissionProcess[], applicationMode, topRecruiters[], jobRoles[{title,avgSalary,description}], specializations[], subjects[], syllabus[{yearOrSemester,subjects[]}], topColleges[{name,slug,fees,rating}], pros[], cons[], faqs[], meta_title, meta_desc, seo_keywords[]. `category` filter in `lib/db` is never used by pages (pages use `level` and `stream`).

### 4.3 Exam
- types: flat `examDate, applicationStart, applicationEnd, resultDate, eligibility:string, pattern:string, syllabus:string, website, fees:number, conductedBy, status`.
- Real: `importantDates[{event,date,note}]`, `applicationFees[{category,amount}]`, `eligibility{minAge,maxAge,minPercentage,requiredSubjects[],attempts,details}`, `officialWebsite` (not `website`), `patternSections[{section,questions,marks,time,negativeMarking}]`, `syllabusTopics[{subject,topics[]}]`, `resultInfo{howToCheck,scorecard,validity,tieBreaking,normalisation,counsellingStart}`, `careerProspects{description,jobRoles[],avgStartingSalary,topRecruiters[],higherStudies[]}` (form uses `career_*` flat keys; edit page maps `career`), `counsellingProcess[{step,title,description,duration}]`, `acceptingColleges[{name,slug,cutoff}]`, `preparationTimeline[{phase,weeks,focus,hoursPerDay,tips[]}]` (form uses `tipsText`), `previousCutoffs[{year,college,program,general,obc,sc,st}]`, `reservation[{category,percentage,description}]`, `newsUpdates[{date,title,link,tag}]`, `yearWiseStats[{year,registrations,appeared,qualified,qualifyingScore,topScore}]`, plus streams[], languages[], documentsRequired[], examDayTips[], allowedItems[], prohibitedItems[], preparationTips[], bestBooks[], topCoachings[], examCenters[], seo_keywords[], and **two status fields**: `status` (draft|published) and `approvalStatus` (pending|approved|rejected) with `rejectionReason`. Edit page also has `slug`, `image_base64`.

### 4.4 Blog
- types: slug, title, category, excerpt, content, author, tags[], coverImage, status.
- Real: `readTime` (alias `read_time`), `approvalStatus` (pending|approved|rejected), `rejectionReason`, `status` (for PATCH body), legacy aliases `body`, `image_url`. **Category vocabularies conflict**: admin list filter {Admission, Exam, College, Career, Scholarship, News}; add/edit/agent forms {Engineering, MBA, Medical, Exams, Student Life, Fees & Finance}; bulk sample {College, Exam}. A blog created with a form category can never be matched by the list filter. Pick one canonical taxonomy (and make it a backend enum/config) for Delhi.

### 4.5 Lead
- types: name, phone, email, stream, status, source, notes:string, preferred_date, preferred_time.
- Real (`admin/leads` local interface): course, priority, assignedTo (populated `{name}` or id), assignedAt, pipelineStatus, followUpDate, sessionStatus, bookingRef, sourceUrl, sourcePage, collegeInterest, collegeSlug, message, `notes: [{note, addedBy, date}]` (array, not string), `followUps: [{note, addedByName, nextFollowUpDate, createdAt}]`, utm_source/medium/campaign, createdAt/updatedAt. Source keys known to UI (24): counselling_page, whatsapp_widget, floating_button, college_page, college_card, popup_form, homepage_banner, search_results, footer_form, exit_popup, admission_predictor, compare_page, blog_page, exam_page, city_page, stream_page, recommended_colleges, ai_chatbot, email_marketing, social_media, referral, external_link, api_integration, manual (the lead-API source filter list additionally has cutoff_page).
- Two separate status machines: admin `status` (pending, confirmed, completed, cancelled, rescheduled, spam) vs agent `pipelineStatus` (new, contacted, interested, followup_scheduled, converted, lost). Both live on the lead; admin UI shows both.

### 4.6 Review / QnA / Alumni
- Review (types): collegeId, collegeName, userName, userEmail, rating, title, comment, course, year, status. Page also reads `approvalStatus`, `collegeSlug`, `collegeId.name` (populated), `pros[]`, `cons[]`.
- QnA (types): collegeId, collegeName, question, answer, askedBy, askedByEmail, answeredBy, status. Page uses **`college` (name string), `stream`, `isAlumni`, `verified`, `helpful`, `approvalStatus`** and sends `answeredBy:'Admin'`; no `collegeId`/`askedByEmail`.
- Alumni (types) fields not exercised by the page beyond moderation; cards read name, graduation year, role/company, location, linkedin, message, status.

### 4.7 Other entities with no TS type at all
Agent (only in `lib/agent-auth.ts`), Guide (local interface in guides page), Testimonial, Hero slide, Experience video, Notification, Student, Integration/Delivery, Site banner, Online course/university/certification/step/FAQ/testimonial/settings. Delhi should generate a single `types/` (zod schemas or OpenAPI-generated) for all of these.

### 4.8 Contract smells to fix in the rebuild
1. Same concept, three payloads: `PATCH /colleges/:id/approve|reject`, `PATCH /blogs/:id/status {status}`, `PATCH /exams/:id/status {approvalStatus}`. Unify to `POST /:resource/:id/review {decision, reason}`.
2. `status` vs `approvalStatus` vs publish `status` on exams/blogs; admin filters send the wrong one.
3. List endpoints: default limit unknown/small (blogs doc note says 25) and exams/reviews/alumni lists pass no `limit` -> silently truncated. Require server pagination `page, limit, sort`, and a `meta` object.
4. `PUT /leads/:id/status` is overloaded (status, priority).
5. `POST /qna/bulk` used for single create.
6. Upload signature response shape (1.8) and JSON-vs-multipart `POST /upload` duality.
7. Bulk endpoints respond in two shapes (`data.{created,failed[]}` vs top-level `created/failed/results`).
8. Snake_case (colleges, online) vs camelCase (exams, courses, blogs) field naming in the same API.
9. Legacy base64 image fields still read by several pages.

---

## 5. Reusable components and their props

| Component | File | Props / API | Used by | Port notes |
|---|---|---|---|---|
| `BulkUploadModal` | `components/BulkUploadModal.tsx` (and byte-identical `components/agent/BulkUploadModal.tsx`) | `{open, onClose, onComplete, title, itemNoun, sampleItem, requiredFields[], uploadOne(item)}` | agent colleges/exams/blogs, admin guides | Keep one copy. Add: schema validation (zod), CSV option, dry-run, row concurrency (3-5), per-row error export. |
| `BlogImageUploader` | `components/BlogImageUploader.tsx` | `{value: string, onChange(v: string)}` | admin blogs add/edit | Upload-file (drag/drop, 10 MB, compress to 1200 px JPEG q.85) or paste URL; preview with source label (inline/Cloudinary/external). Hard-coded folder `collegepune/blogs`. Generalise to `ImageUploader({value,onChange,folder,maxWidth,aspect})` and use it for colleges (4 copies of compress/upload code exist), banners, hero, exam. |
| `ExamFormFields` | `components/ExamFormFields.tsx` | exports `Section{title,children,defaultOpen}`, `ArrayInput{label,items,setItems,fields[{key,label,type?,options?,placeholder?}],itemLabel}`, `ChipInput{label,value,onChange,placeholder?,options?}`, consts `TYPES, CATEGORIES, MODES, NEWS_TAGS`, `inputCls, labelCls`, `splitList()` | admin exams add/edit only | Agent exam forms and college forms re-implement the same three primitives inline (`ArrayInput` with `type:"file"` support + `uploadFolder` in college copy). Merge into `components/form/*`. |
| Section / ArrayInput / ChipInput (inline copies) | colleges add, colleges [id], agent colleges add/[id], agent exams add/[id] | same shapes (college version adds file field) | | 6 duplicate copies |
| `OnlineCrud` | `app/admin/online/_components/OnlineCrud.tsx` | `{resource, title, subtitle, icon, fields: FieldDef[], empty, columns[], itemName, sample}`; `FieldDef {key,label,type: text\|textarea\|number\|select\|checkbox\|image\|list, options?, hint?, placeholder?, rows?, half?, folder?}`. Includes list, modal form, reorder, toggle, delete, bulk dialog | online certifications/faqs/steps/testimonials | Best-designed component in the repo: schema-driven CRUD. Use it as the base for testimonials, hero, videos, guides-lite, banners in Delhi. |
| `EntityBulkUpload` | `app/admin/online/_components/EntityBulkUpload.tsx` | `{endpoint, backHref, title, itemName, sample, fieldNotes[{field,note}]}` | online courses/universities | upsert-by-slug semantics, field docs table |
| `lib/exportLeads` | see 1.10 | | admin leads | keep |
| `lib/agent-auth` | see 1.3 | `ROLE_PERMISSIONS, ROLE_LABEL, ROLE_COLOR, getEffectivePermissions, hasPermission(agent,perm), hasAnyPermission, agentFetch, agentLogin, fetchAgentProfile, setAgentSession, clearAgentSession, getAgentData` | agent portal | permissions must come from API (single source of truth), not a duplicated table |
| Agent "ActionCard", "StatBox", "FilterChip" | inline in agent pages | | | small |

---

## 6. Pune-specific hard-coding to parameterise for Delhi

Single `site.config` (env + DB-backed "site settings") recommended: `{cityName, cityPlural, citySlugSuffix, state, domain, siteUrl, adminTitle, brandName, brandShort, logo, primaryColor, supportEmail/phone, defaultStreams[], defaultExams[], blogCategories[], areas[], defaultCity, apiHeaderPrefix}`.

| Where | What is hard-coded | Delhi action |
|---|---|---|
| `app/layout.tsx`, login pages, both layouts | "CollegePune", "CollegePune Admin Panel", placeholder `admin@collegepune.com`, copyright, logo/gradient | brand config |
| `lib/api.ts` default API URL; `seed-exams.mjs`; `.github/workflows/deploy.yml` (`api.collegepune.tech`, `/var/www/admin`, `collegepune.tech/admin`) | Pune hosts, VPS path, PM2 name | env only; new CI |
| `app/api/revalidate/route.ts` | default `https://collegepune.com`, fallback secret | env, mandatory |
| "View on site" links (colleges, courses, blogs, reviews, lead-API docs sample, agent lists, college-headers) | `collegepune.com`, `college-dummy-frontend-kqqx.vercel.app`, `college-pune-frontend-website.vercel.app`; route patterns `/colleges/:slug`, `/courses/:slug`, `/blog/:slug` (note: **`/blog`** singular) | `SITE_URL` + route table |
| `colleges/add`, `colleges/[id]`, `agent/colleges/add|[id]` | `CITIES = [Pune, Mumbai, Nagpur, Nashik, Aurangabad, Kolhapur, Solapur, Amravati, Thane, Navi Mumbai]`, default `city: "Pune"`, `STREAMS = [Engineering, MBA, Medical, Law, Arts & Science, Management, Architecture, Commerce]`, `TYPES`, `NAAC_GRADES`, `EXAMS = [NEET, JEE Main, MHT-CET, CAT, SNAP, XAT, NMAT, GMAT, MAT, CMAT]` (MHT-CET/SNAP are Maharashtra), `SECTORS`, `GALLERY_TYPES`, `COURSE_LEVELS`, `UNIVERSITY_TYPES`, `CATEGORIES`, `placement_year` default "2024/2025", section headings "Courses & Fees 2026", "Cutoffs 2025", "Placement Statistics 2024", placeholders "pune university", "Pune International Airport", "PMPML buses", "Mumbai-Pune Expressway", affiliation sample "SPPU", image folder prefix `collegepune/...` | all from config; Delhi: DU/IPU/DTU/NSUT, CUET, IPU CET, JEE Main, NEET, CAT, CLAT, NID; Delhi areas; years computed |
| `agent/colleges/page.tsx` sample | "Example Engineering College", city Pune, affiliation SPPU | config |
| `exams/*` | `CATEGORIES`, `MODES`; sample MHT-CET with Maharashtra text; placeholders "Pune, Mumbai, Nagpur..."; seed list of 15 exams | Delhi exam seed |
| `courses/*` | `LEVELS`, `STREAMS` lists (list page has 14 streams, add page has more incl. Hotel Management...), bulk sample mentions "Pune", slugs `coep-college-of-engineering-pune`, `pict-pune-...`; meta_title template "... in Pune 2026" | config |
| `blogs/*` | categories (3 conflicting lists), default author "CollegePune Editorial", placeholder "Top Engineering Colleges in Pune 2026", `MHT-CET 2026` tag placeholder, bulk sample text, ISR scope names | config |
| `qna`, `students`, `announcements` | stream lists (3 different lists), `CITIES` (7 Maharashtra) | config |
| `admin/guides`, `college-headers` | all samples and placeholders; **44 Pune-specific entries in college-headers** (stream guide slugs `*-colleges-pune`, 12 Pune localities, MHT-CET, NATA...) | rebuild map for Delhi areas (Dwarka, Rohini, Saket, Janakpuri, Laxmi Nagar, Noida/Gurgaon border...) and Delhi exam slugs, driven by DB not code |
| `admin/online/universities` | `is_pune` flag (pins to top), samples "Symbiosis SCDL", "Pune-headquartered", testimonial placeholder city Pune | rename to `is_local`/`is_city_pinned`, driven by `cityName` |
| `admin/online/*` samples | Unsplash image URLs, brand copy | neutral samples |
| Dashboard | by-city bar chart (useful if multi-city) | optional |
| Lead-API docs/headers | `X-CollegePune-*` headers, `collegepune.com` source URL | prefix from backend config; must match backend implementation |
| `lib/exportLeads` consumer | filename `collegepune-leads_*` | brand config |
| Tailwind `orange` palette + gradients | brand colour | token in config |
| Page `<title>`/Inter font | fine | |

---

## 7. Dead / unfinished / buggy items (do not port as-is)

Dead or stub:
- `/admin/posters`, `/admin/qa`, `/admin/settings` - "Coming soon" placeholders, no nav link.
- `/admin/colleges/preview/[slug]` - orphan, published-only, legacy base64 images.
- `/agent/blogs/add`, `/agent/colleges/bulk-upload` - orphan duplicates of modal flows.
- `components/BulkUploadModal.tsx` vs `components/agent/BulkUploadModal.tsx` - duplicate file.
- `lib/db.ts` unused helpers: `getAdminMe, getCollegeById, getCollegeBySlug, createCollege, permanentDeleteCollege (DELETE /colleges/:id/permanent), getCourseById, createCourse, updateCourse, updateCourseStatus, deleteCourse, getAllQnA, updateQnAStatus, deleteQnA`. `axios` dependency unused. `types/index.ts` unused.
- `?next=` param in `endSession()` is never honoured by login.
- Superseded/legacy: base64 images for Hero/Exam, `sidebar_image_1/2`, `logo_base64`.

Bugs / risks to avoid:
1. Agent dashboard quick-action links `/agent/colleges/new`, `/agent/blogs/new` -> 404.
2. Admin colleges list "View" link is relative `/colleges/<slug>` -> 404 on admin host.
3. Exams list filter semantics mismatch (approval vs publish status); blogs list same; `${BACKEND_API_URL}` quoted literal.
4. Lists silently capped (colleges 100, QnA 100, courses 200, blogs 200, leads 200, banners 500, exams/reviews/alumni default) with no pager; header "total" may exceed rows shown.
5. Students page counters computed from the current page only.
6. Layout badge omits exams; no pending-count for reviews/QnA/alumni (all moderation queues).
7. Course edit form drops many fields (possible data loss on PUT if backend replaces).
8. Two `apiFetch` implementations; only one handles 401. Many pages never redirect on expiry.
9. Token in localStorage, route guard presence-only, agent routes not permission-guarded.
10. Hard-coded revalidate secret fallback in source.
11. Two Toasters mounted on many pages (duplicate toasts).
12. Hero reorder uses `order +- 1` (collisions) while others swap; videos swap through a dedicated `/reorder` endpoint.
13. No unsaved-changes guard on 800-1000-line forms; no draft autosave; whole `form` object spread into payload (`...form` sends UI-only keys like `reach_by_air`, `hostel_charges`, `isFeatured` strings...).
14. Bulk college upload is N sequential requests (a 200-college file = 200 round trips, no resume).
15. Search fires per keystroke on colleges list (no debounce).
16. Online signature response shape inconsistency (1.8).
17. `lib/exportLeads` neutralises formulas by prefixing `'` for `-`, which also mangles negative numbers and phone numbers with leading `+` outside `textCell` (acceptable, but note).

---

## 8. Role and approval workflows

**Roles**: (1) Admin (separate `Admin` collection, `POST /auth/login`, full UI, no role granularity) and (2) Agent (`/agents/*`, 8 roles + custom permission set, scoped portal). Agents are created/managed by admin at `/admin/agents`.

**Approval states**
| Entity | Fields | Agent flow | Admin flow |
|---|---|---|---|
| College | `status`: draft, pending_approval, published, rejected, archived; `rejectionReason` | `POST /agent/colleges {submitForApproval:false}` -> draft; `{submitForApproval:true}` -> pending_approval; edit published -> resubmit | Approvals tab: approve -> published (`PATCH .../approve`); reject with reason (`PATCH .../reject {reason}`); direct create/edit via `/colleges` (status draft/published); archive = soft delete |
| Exam | `status` draft/published + `approvalStatus` pending/approved/rejected + `rejectionReason` | `POST /agent/exams` -> pending always (no draft); edit -> pending again | approve/reject via `PATCH /exams/:id/status {approvalStatus,reason}`; admin direct create sets status; bulk can pre-approve |
| Blog | `approvalStatus` pending/approved/rejected (+ reason) | `POST /blogs/agent/create` -> pending; `PUT /blogs/agent/:id` -> pending again | approve/reject via `PATCH /blogs/:id/status {status[,reason]}`; admin create/bulk default approved; each action revalidates ISR |
| Course | `status` draft/published only | no agent course UI (permission strings exist `course:*` but no pages) | direct |
| Review, Q&A, Alumni (user-generated) | `status`/`approvalStatus` pending/approved/rejected | n/a | moderation queues; Q&A answer sets status + `answeredBy` |
| Lead | `status` (admin) + `pipelineStatus` (agent) + `assignedTo` | agent sees only `my/leads`; moves stages; adds follow-ups | admin assigns in bulk (`lead:assign` equivalent), changes status/priority |
| Everything else (hero, banners, testimonials, videos, guides, online/*) | `isActive` or `status` toggle, `order` | admin only | immediate publish, no approval |

---

## 9. Endpoint inventory (what the Delhi backend must expose)

(`:id` normalised; * = used only by agent portal; ~ = defined but not used by any page.)

Auth/profile: `POST /auth/login`, `GET /auth/me`~, `POST /agents/login`*, `GET /agents/me/profile`*.
Colleges: `GET /colleges`, `GET /colleges/stats`, `GET /colleges/pending/approvals`, `GET /colleges/id/:id`, `GET /colleges/:slug`, `POST /colleges`, `PUT /colleges/:id`, `DELETE /colleges/:id`, `DELETE /colleges/:id/permanent`~, `PATCH /colleges/:id/{approve|reject|featured|recommended}` (4), `GET /agent/colleges`*, `POST /agent/colleges`*, `GET /agent/colleges/:id`*, `PUT /agent/colleges/:id`*, `POST /agent/colleges/bulk-upload`*.
Courses: `GET /courses`, `GET /courses/id/:id`, `GET /courses/stats/overview`, `POST /courses`, `POST /courses/bulk`, `PUT /courses/:id`, `PATCH /courses/:id/status`, `DELETE /courses/:id`.
Exams: `GET /exams`, `GET /exams/id/:id`, `GET /exams/pending/approvals`, `POST /exams`, `POST /exams/bulk`, `PUT /exams/:id`, `PATCH /exams/:id/status`, `DELETE /exams/:id`, `GET|POST /agent/exams`*, `GET|PUT /agent/exams/:id`*.
Blogs: `GET /blogs`, `GET /blogs/id/:id`, `GET /blogs/pending/approvals`, `POST /blogs`, `PUT /blogs/:id`, `PATCH /blogs/:id/status`, `DELETE /blogs/:id`, `GET /blogs/agent/my-blogs`*, `POST /blogs/agent/create`*, `PUT /blogs/agent/:id`*.
Moderation: `GET /reviews`, `PATCH /reviews/:id/status`, `DELETE /reviews/:id`; `GET /qna`, `GET /qna/stats`, `POST /qna/bulk`, `PUT /qna/:id`, `PATCH /qna/:id/status`, `DELETE /qna/:id`; `GET /alumni`, `PATCH /alumni/:id/status`, `DELETE /alumni/:id`.
Leads: `GET /leads`, `GET /leads/:id`, `PUT /leads/:id/status`, `GET /leads/stats/dashboard`, `GET /leads/managers`, `POST /leads/bulk/assign`, `GET /leads/my/leads`*, `PUT /leads/:id/pipeline`*, `POST /leads/:id/followup`*.
Students/notifications: `GET /students/all`, `GET /students/applications/overview`, `GET|POST /notifications`, `DELETE /notifications/:id`.
Agents: `GET|POST /agents`, `PUT|DELETE /agents/:id`, `PUT /agents/:id/password`.
Site content: `GET /testimonials/admin/all`, `POST /testimonials`, `POST /testimonials/seed`, `PUT|DELETE /testimonials/:id`; `GET /hero/admin/all`, `POST /hero`, `PUT|DELETE /hero/:id`; `GET /experience-videos/admin/all`, `POST /experience-videos`, `PUT /experience-videos/reorder`, `PUT|DELETE /experience-videos/:id`; `GET /guides/admin/all`, `POST /guides`, `PUT|DELETE /guides/:id`; `GET /site-banners`, `PUT /site-banners/:slot`.
Uploads: `POST /upload`, `POST /upload/file`, `GET /upload/signature`.
College Lead API: `GET /college-lead-api`, `GET .../overview`, `GET .../available-colleges`, `POST /college-lead-api`, `GET|PUT|DELETE /college-lead-api/:id`, `PATCH .../:id/toggle`, `POST .../:id/{test|reveal|regenerate}`, `GET .../:id/deliveries`, `POST /college-lead-api/deliveries/:deliveryId/retry`. (External, documented in UI but not called: `GET /college-api/leads`, `GET /college-api/leads/:id`, `PATCH /college-api/leads/:id/status`, `GET /college-api/deliveries`, auth header `X-API-Key`; outbound webhook signed with `X-...-Signature: sha256=<hmac>`.)
Online: `GET|POST /online/courses`..., `GET /online/courses/admin/all`, `GET /online/courses/admin/:id`, `POST /online/courses`, `PUT|DELETE /online/courses/:id`, `POST /online/courses/bulk`; same 6 for `/online/universities`; `GET /online/content/:resource/admin/all`, `POST /online/content/:resource`, `PUT|DELETE /online/content/:resource/:id`, `POST /online/content/:resource/bulk` (resource = certifications | testimonials | faqs | steps); `GET|PUT /online/settings`.
Local: `POST /api/revalidate` (admin app) -> frontend `POST /api/revalidate`.

---

## 10. Effort estimate (S <= 1 day, M = 2-4 days, L = 5+ days; one dev, includes backend wiring and QA; assumes shared primitives are built first)

| Module | Size | Why |
|---|---|---|
| Foundation: env/config, API client (single, typed, 401 handling), auth + guards (middleware/cookie), layout/nav (permission-aware), toast, design tokens, shared form kit (Section/ArrayInput/ChipInput/ImageUploader/Select), table+pagination+filters kit | **L** | everything depends on it; removes ~6 duplicate copies |
| Login (admin + agent, unified) | S | |
| Dashboard (+ single stats endpoint) | S | |
| Colleges (list w/ pagination+filters, one add/edit form (admin+agent mode), bulk, status, featured/recommended, uploads) | **L** | ~120 fields, 20+ repeater sections, 3 upload types |
| Approvals (colleges, blogs, exams, + counts badge) | S | |
| Leads (filters, date presets, detail, bulk assign, CSV export, pagination) | **L** | most-used by sales; needs server pagination/export |
| Agent portal: leads pipeline + profile + dashboard | M | |
| Agent portal: college/exam/blog submission | M (mostly reuse of admin forms with `mode=agent`) | |
| Blogs (list, form, ImageUploader, bulk, ISR) | M | |
| Exams (list, big form, bulk, seed script) | **L** | ~70 fields, 25 repeaters |
| Courses (list, full form, bulk) | M | |
| Reviews, Alumni moderation | S each | |
| Q&A (moderation + add + stats) | M | |
| Agents/roles/permissions admin | M | permission catalogue should be API-driven |
| Students list, Student applications, Announcements | S each | |
| Hero, Testimonials, Experience Videos (signed upload), Banners (site + per-college) | S, S, M, M | build from schema-driven CRUD |
| Guides + College Header Content | M (merge into one screen) | Delhi slug map is content work too |
| College Lead API (list + 4-tab detail + logs) | **L** | webhook config, secrets, test, retries |
| Online vertical (universities, courses, 4 content types, settings, bulk) | **L** (can be deferred if Delhi launches without "Online") | |
| ISR/revalidate hooks for all content | S-M | prefer backend-triggered webhook |
| Test/QA/accessibility pass | M | none exists today |

Rough total: about 9-12 developer-weeks for functional parity; about 5-6 weeks for a "usable admin" MVP (items 1-8 of the build order).

---

## 11. Recommended build order for the Delhi admin

1. **Foundation** (config/branding/city parameters, API client, auth, guards, layout, form kit, table kit) - nothing else is reusable without it.
2. **Login + Dashboard** (single `/admin/stats` endpoint).
3. **Colleges** (list + unified form + status/featured/recommended + uploads) - core inventory; unblocks courses, banners, lead-API, reviews.
4. **Leads** (list, filters, detail, assign, export) + **Agents/roles** (so assignment works) - revenue path.
5. **Approvals + Agent portal** (leads pipeline first, then college/exam/blog submission) - only if Delhi uses agent staff from day one; otherwise defer 5b.
6. **Blogs** (with ISR hook) and **Exams** (+ Delhi seed list) - SEO content engine.
7. **Courses**, then **Reviews + Q&A + Alumni** moderation queues.
8. **Banners/Hero/Testimonials/Videos/Guides + College Header Content** (CMS surface of the home and filter pages).
9. **College Lead API / webhooks**, **Announcements, Students, Student Applications**.
10. **Online vertical** (last, only if the Delhi site has an "Online" landing page).

## 12. Merge / drop recommendations
- **Drop**: `/admin/posters`, `/admin/qa`, `/admin/settings` stubs; `/admin/colleges/preview/[slug]`; `/agent/blogs/add`; `/agent/colleges/bulk-upload`; duplicate `components/agent/BulkUploadModal`; unused `axios`, `types/index.ts`, unused db helpers; legacy base64 image paths.
- **Merge**:
  - College add + edit (+ agent add/edit) -> one `CollegeForm` with `mode: create|edit` and `actor: admin|agent` (submit-for-approval buttons only for agent).
  - Exam add + edit + agent add/edit -> one `ExamForm`; Blog add + edit -> `BlogForm`; Course add + edit -> `CourseForm` (fixes data-loss risk).
  - `college-headers` into `guides` (a "filter-page headers" tab/status column).
  - `student-applications` into `students` (tab).
  - Admin `testimonials` and `online/testimonials` -> one Testimonials screen with a `scope` (home | online) field; `hero`, site banners and per-college banners (`college-images`) -> one "Banners & Media" area.
  - Reviews, Q&A, Alumni, Approvals -> one "Moderation" inbox with tabs and counts (single endpoint with `type` param); also covers college/blog/exam approvals.
  - Admin leads + agent leads -> one Leads module whose columns/actions are permission-filtered (agent sees `my/leads`).
  - Agent dashboard/profile -> role-aware dashboard.
  - The four list-shaped online screens already share `OnlineCrud`; extend that to hero/testimonials/videos/announcements.
- **Keep as patterns**: `lib/exportLeads` (CSV), `BulkUploadModal` contract (`requiredFields`, `uploadOne`), `OnlineCrud` field-schema approach, `apiFetch` 401 handling, write-only secret fields in lead-API, debounced search in college-lead-api, direct-to-Cloudinary signed uploads for video/PDF.
- **Cross-cutting improvements to include from the start**: pagination + server sorting everywhere, debounced search, cookie-based auth with middleware, typed API client generated from backend schemas (zod/OpenAPI), single `SITE_URL`, a backend-driven revalidate hook for all public content, central enum/config for streams/exams/categories/areas (fetched from backend `/config` so admin forms and the public site never drift), unsaved-changes guard and draft autosave on the long forms, audit log of admin actions.
