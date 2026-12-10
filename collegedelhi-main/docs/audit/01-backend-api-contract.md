# 01 - Backend API Contract (college-pune-backend)

Audit of `C:\Users\Ram Ravi Yadav\Downloads\college-pune-backend-main\college-pune-backend-main` (Express 4 + Mongoose 8, Node 20.x, `package.json:25-27`).
Purpose: faithful re-implementation on PostgreSQL for CollegeDelhi.
Method: every `src/routes/*.routes.js`, every controller/middleware/util/service/config read in full. No `.env` file opened, nothing installed or run. Env var NAMES only.

Conventions in this document:
- All paths are relative to `src/` unless prefixed `root:` (repo root). `file:NN` = line number in that file.
- Handler line = the line where the handler function is declared in the controller.
- Auth legend: **P** public; **A** admin JWT (`protect`, `middleware/auth.middleware.js:4`); **A+** `protect` + `adminOnly` (equivalent to A, see section 4.4); **AG** agent JWT (`protectAgent`, `middleware/agent.middleware.js:5`); **AG+perm** agent JWT plus permission string (`checkPermission`, `agent.middleware.js:37`); **AA** admin OR agent JWT (`protectAdminOrAgent`, `agent.middleware.js:57`); **S** student JWT (`studentProtect`, `middleware/student.middleware.js:4`); **K** college API key (`protectCollegeApi`, `middleware/collegeApi.middleware.js:11`); **C** cron secret.
- "Wrapper" = JSON envelope. Unless stated, success bodies carry `success: true`.
- Ids are Mongo ObjectId strings (24 hex) exposed as `_id`; documents are returned as raw Mongoose docs (`_id`, `__v`, `createdAt`, `updatedAt` included) unless a projection is stated.

---------------------------------------------------------------------

## 1. Summary: how routers are mounted, and route counts

Routers are mounted in `app.js:179-266`. Total HTTP route registrations: **237** (236 `router.<verb>` calls across 29 route files, counted by regex, plus `GET /api/health` at `app.js:269`). 3 of them (`/api/debug/*`) exist only when `NODE_ENV !== 'production'` (`app.js:178`). A final `app.use('*')` 404 handler (`app.js:280`) and a global error handler (`app.js:288`) follow.

| Base path (mount line) | Route file | Routes | Auth mix |
|---|---|---|---|
| `/api/debug` (app.js:179, non-prod only) | debug.routes.js | 3 | all P (no auth at all) |
| `/api/auth` (183) | auth.routes.js | 5 | 2 P, 3 A |
| `/api/colleges` (186) | college.routes.js | 15 | 5 P, 1 AG, 9 A |
| `/api/reviews` (189) | review.routes.js | 4 | 2 P, 2 A |
| `/api/leads` (192) | lead.routes.js | 14 | 1 P, 10 A, 3 AG |
| `/api/counselling` (193) | counselling.routes.js | 1 | P |
| `/api/courses` (196) | course.routes.js | 11 | 6 P, 5 A |
| `/api/exams` (199) | exam.routes.js | 10 | 3 P, 7 A |
| `/api/blogs` (202) | blog.routes.js | 11 | 3 P, 5 A, 3 AG |
| `/api/qna` (205) | qna.routes.js | 8 | 3 P, 5 A |
| `/api/alumni` (208) | alumni.routes.js | 4 | 2 P, 2 A |
| `/api/agents` (211) | agent.routes.js | 9 | 1 P, 6 A, 2 AG |
| `/api/agent` (212) | agent.college.routes.js | 6 | all AG+perm |
| `/api/agent` (213) | agent.exam.routes.js | 6 | all AG+perm |
| `/api/students` (216) | student.routes.js | 40 | 4 P, 34 S, 2 A+ |
| `/api/testimonials` (219) | testimonial.routes.js | 6 | 1 P, 5 A+ |
| `/api/hero` (220) | hero.routes.js | 6 | 1 P, 5 A+ |
| `/api/site-banners` (223) | siteBanner.routes.js | 2 | 1 P, 1 A+ |
| `/api/news` (224) | news.routes.js | 1 | P |
| `/api/experience-videos` (228) | experienceVideo.routes.js | 6 | 1 P, 5 A+ |
| `/api/online` (232) | online.routes.js | 25 | 9 P, 16 A+ |
| `/api/guides` (236) | guide.routes.js | 7 | 2 P, 5 A+ |
| `/api/accommodations` (240) | accommodation.routes.js | 6 | 3 P, 3 A+ |
| `/api/upload` (244) | upload.routes.js | 3 | 3 AA |
| `/api/whatsapp` (248) | whatsapp.routes.js | 3 | 1 C, 2 A |
| `/api/notifications` (252) | notification.routes.js | 3 | 3 A |
| `/api/activity` (256) | activity.routes.js | 3 | 3 S |
| `/api/college-lead-api` (260) | collegeLeadApi.routes.js | 13 | 13 A (`router.use(protect)` at :23) |
| `/api/college-api` (266) | collegePartner.routes.js | 5 | 5 K (+ per-key rate limiter) |
| `/api/health` (app.js:269) | inline in app.js | 1 | P |
| **Total** | | **237** | |

Mount quirks the re-implementation must reproduce or deliberately decide on:
- `/api/agents` (plural, agent CRUD + self profile) and `/api/agent` (singular, agent-scoped colleges/exams) are DIFFERENT prefixes.
- Both `/api/agent` routers call `router.use(protectAgent)` (`agent.college.routes.js:15`, `agent.exam.routes.js:15`). Consequence: ANY request under `/api/agent/*`, including unknown paths, returns 401 (not 404) without an agent token; and a valid request is authenticated twice (harmless).
- `/api/college-api` (partner API) is mounted OUTSIDE `/api/leads` deliberately so the public-write limiter does not apply (`app.js:262-266`).
- Express matches in declaration order; several files rely on specific-before-wildcard ordering (called out per table). A Postgres/other-framework port must keep static segments (`/stats`, `/featured/all`, `/pending/approvals`, `/id/:id`, `/slug/:slug`, `/me/...`, `/admin/all`, `/bulk`, `/filters`) ahead of `/:slug` or `/:id`.

---------------------------------------------------------------------

## 2. Route tables (one per route file)

Notation in "Reads" column: `q:` query string, `b:` JSON body, `p:` path param. Pagination defaults are exactly as coded; note that **no list endpoint caps `limit`** except where stated. `parseInt` of garbage gives NaN and the query errors (400 or 500 depending on handler).

### 2.1 auth.routes.js - mount `/api/auth` (`routes/auth.routes.js`)

| Method | Path | Auth / middleware | Reads | Behaviour / side effects | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/auth/create-default-admin` | P; no limiter | b: `bootstrapSecret` | Returns 404 when `NODE_ENV==='production'`, or when `ADMIN_BOOTSTRAP_SECRET` unset/mismatched. 400 if `ADMIN_BOOTSTRAP_EMAIL`/`_PASSWORD` unset; 409 if admin exists; else creates Admin "Super Admin". | 201 `{success,message}` (never echoes credentials) | route :21; ctrl auth:124 |
| POST | `/api/auth/login` | P; `authLimiter` (20 / 15 min / IP); express-validator `email.isEmail`, `password.notEmpty` | b: `email`, `password` | Finds Admin, rejects inactive, bcrypt compare, sets `lastLogin`, signs JWT `{id}` (exp `JWT_EXPIRE` default 7d). | 200 `{success,message:'Login successful',token,admin:{id,name,email,role,lastLogin}}`. Validation fail: 400 `{success:false,errors:[express-validator objects]}` (NO `message`). Bad creds: 401 `{success:false,message}` | route :22; ctrl auth:15 |
| GET | `/api/auth/me` | A | - | Reload admin | 200 `{success,admin:{id,name,email,role,isActive,lastLogin,createdAt}}` | route :25; ctrl auth:87 |
| POST | `/api/auth/change-password` | A | b: `currentPassword`,`newPassword` (>=6 chars) | Verifies current password, saves new (bcrypt via pre-save hook). Does not revoke existing tokens. | 200 `{success,message}`; 400/401 `{success:false,message}` | route :26; ctrl auth:165 |
| POST | `/api/auth/logout` | A | - | No-op (client discards token). | 200 `{success,message}` | route :27; ctrl auth:216 |

### 2.2 college.routes.js - mount `/api/colleges`

Order-sensitive: specific routes at :10-14 precede `/:slug` at :18.

| Method | Path | Auth | Reads | Behaviour / side effects | Success response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/colleges/stats` | P | - | 10 count/aggregate queries, uncached. `courseOfferings` = sum of `courses_fees` array sizes over published colleges. | `{success,data:{total,published,draft,archived,pendingApproval,featured,courseOfferings,byCity:[{_id,count}],byStream:[{_id,count}]}}` | route :10; ctrl college:309 |
| GET | `/api/colleges/featured/all` | P | - | `isFeatured:true,status:'published'`, excludes only `image_base64`, sort `-createdAt`, NO pagination. | `{success,data:[college...],total}` | :11; college:217 |
| GET | `/api/colleges/pending/approvals` | A | - | `status:'pending_approval'`, sort `-createdAt`, `populate('createdBy','name email')`. | `{success,data,total}` | :12; college:229 |
| GET | `/api/colleges/id/:id` | A | p: id | Fetch by ObjectId (admin-only; handler also has owner logic that is dead because only `protect` guards it). 404 not found; 400 on bad id (`{success,message}`). | `{success,data}` | :13; college:142 |
| GET | `/api/colleges/my/colleges` | AG (no permission check) | - | Agent's own colleges. | `{success,data:[{_id,name,city,stream,status,createdAt}],total}` | :14; college:275 |
| GET | `/api/colleges` | P | q: `status`, `city` (exact), `stream` (exact), `search` (case-insens regex on name OR city), `featured=true`, `fields=list`, `page`=1, `limit`=25 | **Important:** because the route has no auth middleware, `req.admin`/`req.agent` are never set, so `getUserInfo` is always null. Default (no `status`) filter = `status:'published'`. But a caller can pass `status=draft/pending_approval/archived/rejected` and read them anonymously. Sort: `createdAt:-1`, with `isFeatured:-1` first when `featured=true`. Projection: always drops `image_base64`; `fields=list` also drops `logo_base64` and 18 heavy sections (reviews, faculty, faqs, news, about, facilities, courses_fees, admission_process, gallery, scholarships, cutoffs, placement_stats, hostel_info, alumni, history, how_to_reach, internship, details). Uses `.lean()`. | `{success,data:[...],total,page,totalPages}` | :17; college:50 |
| GET | `/api/colleges/:slug` | P | p: slug | Non-published -> 404 for everyone (admin cannot read drafts by slug; admin uses `/id/:id`). Returns FULL doc including `image_base64`, `logo_base64`. No view counter. | `{success,data}`; 404 `{success:false,message:'College not found'}` | :18; college:124 |
| POST | `/api/colleges` | A | b: whole college doc; required `name`,`city`,`about`; optional `status` | Slug = `createSlug(name)` (lowercase, every non `[a-zA-Z0-9]` -> `-`, collapse repeats; NOT trimmed of leading/trailing `-`, `college:5`). 400 if slug exists. `status = body.status or 'draft'`. Sets `createdBy=admin id`, `createdByType='admin'`. Mass-assigns `...req.body`. | 201 `{success,message,data}` | :21; college:18 |
| PUT | `/api/colleges/:id` | A | p: id; b: raw doc fields | `findByIdAndUpdate(body,{new,runValidators})`. If `name` changed the slug is regenerated and old slug is NOT remembered (no `oldSlugs` for colleges); no uniqueness precheck (dup -> mongoose error -> 400 with message). | `{success,message:'College updated successfully',data}` | :22; college:160 |
| PATCH | `/api/colleges/:id/featured` | A | b: `isFeatured` (unvalidated) | Sets flag; no cap on count. | `{success,message,data}` | :23; college:190 |
| PATCH | `/api/colleges/:id/recommended` | A | b: `isRecommended` | Sets flag. | `{success,message,data}` | :24; college:204 |
| PATCH | `/api/colleges/:id/approve` | A | - | `status='published'`, `approvedBy=req.admin.id`, `approvedAt=now`; if `createdByType==='agent'` increments that agent's `stats.collegesApproved`. | `{success,message:'College approved and published',data}` | :25; college:241 |
| PATCH | `/api/colleges/:id/reject` | A | b: `reason` | `status='rejected'`, `rejectionReason` (default 'No reason provided'), `rejectedAt`. | `{success,message,data}` | :26; college:259 |
| DELETE | `/api/colleges/:id` | A | - | SOFT delete: `status='archived'`. | `{success,message:'College archived successfully'}` | :27; college:287 |
| DELETE | `/api/colleges/:id/permanent` | A | - | Hard delete. No cascade to reviews/leads/etc. | `{success,message}` | :28; college:298 |

College `status` enum: `draft, pending_approval, published, archived, rejected` (`models/College.js:317`).

### 2.3 review.routes.js - mount `/api/reviews` (POST/PUT/PATCH/DELETE counted by `publicWriteLimiter`)

| Method | Path | Auth / middleware | Reads | Behaviour / side effects | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/reviews` | P; `publicWriteLimiter` (30 / 10 min / IP, non-GET); `verifyRecaptchaMiddleware` (fail-open) | b: `college_slug` or `collegeId`; `userName` or `student_name`; `userEmail`; `rating`; `title`; `comment` or `review_body` (>=10 chars); `pros[]`; `cons[]`; `course`; `year` | Looks college up (any status), creates Review with `approvalStatus:'pending'` (denormalises `collegeSlug`,`collegeName`). No email/notification. | 201 `{success,message,data:review}`; 404 college; 400 validation | route :8; review:5 |
| GET | `/api/reviews` | P | q: `collegeId`, `college_slug`, `status`, `page`=1, `limit`=25 | If `status` given it is honoured publicly (any status). Else if a college filter present -> `approvalStatus:'approved'`. Else (no college filter, no status) -> ALL reviews of every status, publicly. `avg` computed only when college filter and approved filter, by loading ALL approved docs (ignores pagination), rounded to 1 decimal. | `{success,data,reviews(alias of data),total,avg,page,totalPages}` | :9; review:68 |
| PATCH | `/api/reviews/:id/status` | A | b: `status` in `pending,approved,rejected` | On `approved`: recomputes the college's `rating` (1 decimal) and `review_count` from all approved reviews. On reject/pending it does NOT recompute (stale values). | `{success,message:'Review approved',data}` | :10; review:122 |
| DELETE | `/api/reviews/:id` | A | - | Hard delete, no recompute. | `{success,message}` | :11; review:155 |

### 2.4 lead.routes.js - mount `/api/leads` (`publicWriteLimiter` counts every non-GET here, including admin PUT/POST/DELETE)

| Method | Path | Auth / middleware | Reads | Behaviour / side effects | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/leads` | P; limiter; `verifyRecaptchaMiddleware`; express-validator (`name` trim,notEmpty,min 2; `phone` trim,notEmpty, `^[6-9]\d{9}$`; `email` optional isEmail; `source` optional string) | b: `name`,`phone`,`email`,`stream`,`course`,`preferred_date`,`preferred_time`(morning/afternoon/evening/''),`message`,`collegeInterest`,`collegeSlug`,`source`,`utm_source/medium/campaign/term/content`; headers `Referer`,`User-Agent`; `req.ip` | See 2.4.1 (dedupe-by-phone + side effects). | New: 201 `{success,message:'Lead captured successfully!...',bookingRef,data:{id,name,bookingRef,status,source}}`. Existing phone: **200** `{success,duplicate:true,message,bookingRef,data:{id,name,bookingRef,status,source}}`. Validation fail 400 `{success:false,errors:[...]}`. Other errors 500 `{success:false,message:'Server error. Please try again.'}` | route :45; lead:184 |
| GET | `/api/leads` | A | q: `status`,`source`,`priority`,`assignedTo`,`page`=1,`limit`=20,`search`(regex on name/phone/email/bookingRef),`startDate`,`endDate`,`sortBy`=`-createdAt` (any field; leading `-` = desc) | Date bounds: bare `YYYY-MM-DD` interpreted as an IST calendar day (+05:30), start 00:00:00.000, end 23:59:59.999; full ISO honoured as given; unparseable bound ignored (`lead:26-51`). | `{success,data:[lead],pagination:{page,limit,total,pages}}` | :49; lead:323 |
| GET | `/api/leads/stats/dashboard` | A | - | ~12 queries; "today" = IST day; week = now-7d; month = now-1 calendar month; `dailyTrend` groups by UTC date string for last 30 days (NOT IST). | `{success,data:{total,pending,confirmed,completed,cancelled,today,thisWeek,thisMonth,sourceDistribution,statusDistribution,streamDistribution(top10, null->'Not specified'),priorityDistribution,dailyTrend:[{_id:'YYYY-MM-DD',count}]}}` (distributions are `[{_id,count}]`) | :52; lead:549 |
| GET | `/api/leads/sources` | A | - | all-time and last-30-days counts by source. | `{success,data:{allTime:[{_id,count}],last30Days:[...]}}` | :53; lead:656 |
| POST | `/api/leads/bulk/status` | A | b: `leadIds[]`, `status`, `note` | `updateMany` set status (NOT validated against enum; `updateMany` does not run validators) and push a system note. | `{success,message:'N leads updated successfully',data:{modifiedCount}}` | :56; lead:694 |
| POST | `/api/leads/bulk/assign` | A | b: `leadIds[]`, `agentId` | Agent must exist and be lead-capable (role in lead_manager, sales_person, full_access, super_admin; or custom with any lead:* perm). Sets `assignedTo`,`assignedAt`, resets `pipelineStatus='new'`, pushes note. **Email side effect:** sends ONE `assigned` email for the first lead as sample ("Total N leads assigned") via `sendLeadNotification`. | `{success,message:'N leads assigned to <name> successfully'}` | :57; lead:734 |
| GET | `/api/leads/managers` | A | - | Active agents with lead capability. | `{success,data:[{_id,name,email,role,customRoleName}]}` | :60; lead:926 |
| GET | `/api/leads/:id` | A | p: id | Full Lead doc. | `{success,data}` | :63; lead:392 |
| PUT | `/api/leads/:id/status` | A | b: `status` (required), `note`, `priority`, `assignedTo`, `followUpDate` | Sets fields; `status==='confirmed'` stamps `confirmationDate`; pushes note "Status changed from X to Y[: note]" with `addedBy=admin name`. No email (the `status_update` email template exists but is never invoked). | `{success,message,data:lead}` | :64; lead:418 |
| POST | `/api/leads/:id/notes` | A | b: `note` | Pushes note `{note,addedBy:admin name,date}`. | `{success,message,data:lead}` | :65; lead:479 |
| DELETE | `/api/leads/:id` | A | - | Hard delete. | `{success,message}` | :66; lead:521 |
| GET | `/api/leads/my/leads` | AG (no perm check) | q: `pipelineStatus` ('all' = none), `search`, `page`=1, `limit`=20, `sortBy`=`-createdAt` | Leads where `assignedTo = agent._id`. | `{success,data,pipelineStats:[{_id,count}],pagination:{page,limit,total,pages}}` | :69; lead:795 |
| POST | `/api/leads/:id/followup` | AG (no perm check) | b: `note` (required), `nextFollowUpDate` | Lead must be assigned to caller. Pushes followUp; if date given sets `followUpDate` and `pipelineStatus='followup_scheduled'`. **Email** `followup_added`. | `{success,message,data:lead}` | :70; lead:841 |
| PUT | `/api/leads/:id/pipeline` | AG (no perm check) | b: `pipelineStatus` (required, not enum-checked pre-save), `note` | Assigned-to-caller only. `converted` -> `status='confirmed'`; `lost` -> `status='cancelled'`. Pushes note "Pipeline: old -> new". **Email** `pipeline_update`. | `{success,message,data:lead}` | :71; lead:884 |

Lead enums (`models/Lead.js`): `status`: pending, confirmed, completed, cancelled, rescheduled, spam; `priority`: low, medium, high, urgent; `pipelineStatus`: new, contacted, interested, followup_scheduled, converted, lost; `sessionStatus`: not_started, completed, no_show, rescheduled; `source` enum = 29 values in `LEAD_SOURCES` (`Lead.js:4-36`).

#### 2.4.1 `createLead` exact behaviour (shared by `/api/leads` and `/api/counselling`) - `lead.controller.js:184`
1. express-validator result checked first.
2. `source`: accepted from body only if it is one of the 29 `LEAD_SOURCES`; otherwise inferred (`lead:54-83`): UA contains `WhatsApp` -> `whatsapp_widget`; Referer contains `/counselling`, `/colleges/`, `/compare`, `/predictor`, `/cutoffs`, `/blog/`, `/exams/`, `/city/`, `/colleges-in-pune/`, `/recommended` -> counselling_page, college_page, compare_page, admission_predictor, cutoff_page, blog_page, exam_page, city_page, stream_page, recommended_colleges (first match wins, in that order); default `counselling_page`. **Hidden coupling to frontend URL structure.**
3. `sourceUrl` = Referer; `sourcePage` = Referer with scheme+host stripped; `ipAddress = req.ip` (trust proxy 1).
4. **One phone = one lead**: `Lead.findOne({phone}).sort(-createdAt)`. If found -> `mergeIntoExistingLead` (`lead:98`): fill blank name/email/stream only; if any of collegeInterest/collegeSlug/course present, append to `interests[]`, overwrite headline `collegeInterest/collegeSlug/course/message`, push system note ("New college interest..." or "Repeat enquiry..."); `submissionCount++`, `lastSubmittedAt`; status `completed`/`cancelled` is re-opened to `pending` + `pipelineStatus='new'` (spam stays spam); saved. If the college is new for this lead, `deliverLeadToCollege` runs (errors swallowed). WhatsApp drip NOT re-fired. Responds **200** with `duplicate:true`.
5. Else create with defaults `status:'pending'`, `priority:'medium'`, `submissionCount:1`, `interests:[first]`, `landedAt`. `bookingRef` = `'CP' + last6(Date.now()) + 3-digit random` generated in a pre-save hook (`Lead.js:213`); unique index, no retry on collision. Phone unique-index race (E11000) is caught and merged into the winner (`lead:266-279`).
6. Side effects (awaited before responding): (a) `onLeadCreated` WhatsApp welcome + queued drip (errors swallowed); (b) `deliverLeadToCollege` webhook push to the college's CRM (never throws).
7. No email to student or staff on lead creation (the mailer is only used in assign/follow-up/pipeline).

### 2.5 counselling.routes.js - mount `/api/counselling`

| Method | Path | Auth / middleware | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/counselling` | P; `publicWriteLimiter`; recaptcha mw; validators (name min 2, phone Indian mobile regex; `stream`,`preferred_date`,`preferred_time` optional; no email validator) | same body as `POST /api/leads` | Legacy alias; identical handler `createLead`. | same as `POST /api/leads` | route :24; lead:184 |

### 2.6 course.routes.js - mount `/api/courses`

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/courses` | P | q: `level`,`stream`,`status`,`approvalStatus`,`search` (regex on name, fullName, stream),`page`=1,`limit`=25 | **No default status filter**: drafts and unapproved courses are returned publicly unless the caller passes `status=published`. Excludes `image_base64,syllabus,faqs,admissionProcess,jobRoles,about`. Sort `-createdAt`. | `{success,data,total,page,totalPages}` | :11; course:21 |
| GET | `/api/courses/stats/overview` | P | - | counts + group by level/stream | `{success,data:{total,published,draft,byLevel:[{_id,count}],byStream:[...]}}` | :12; course:123 |
| GET | `/api/courses/slug/:slug` | P | p: slug | Any status (no publish gate). | `{success,data}`; 404 | :13; course:45 |
| POST | `/api/courses` | A | b: required `name,level,stream,duration,description` | Slug = `body.slug` or slugified `(fullName or name)+'-pune'` (**hard-coded "-pune" suffix**, `course:7-11`); if exists appends `-`+last 4 digits of `Date.now()`. `createdBy=admin name`. | 201 `{success,message:'Course created',data}` | :16; course:7 |
| POST | `/api/courses/bulk` | A | b: `courses[]` | Per item: missing required -> failed; slug exists -> `findByIdAndUpdate(...,{runValidators:false})` (update); else create. Sequential. | `{success,message:'N created, M updated, K failed',data:{created,updated,failed:[{name,reason}]}}` | :17; course:96 |
| GET | `/api/courses/id/:id` | A | - | | `{success,data}` | :18; course:54 |
| PUT | `/api/courses/:id` | A | raw body | If `name` changed and no `slug` sent, slug regenerated (`-pune` suffix). | `{success,message:'Course updated',data}` | :19; course:63 |
| PATCH | `/api/courses/:id/status` | A | b: `status`,`approvalStatus` | Sets whichever provided (no cross-effects). | `{success,message:'Status updated',data}` | :20; course:75 |
| DELETE | `/api/courses/:id` | A | - | Hard delete. | `{success,message}` | :21; course:87 |
| GET | `/api/courses/college/:collegeSlug` | P | p: collegeSlug | `status:'published'` AND `topColleges.slug == collegeSlug`; same projection as list; not paginated. | `{success,data}` | :24; course:137 |
| GET | `/api/courses/:slug` | P | p: slug | Same as `/slug/:slug` (declared last). | `{success,data}` | :27; course:45 |

Course enums: `status` published/draft (default draft); `approvalStatus` pending/approved/rejected (default pending); `level`, `stream`, `mode` enums in `models/Course.js:24-36`.

### 2.7 exam.routes.js - mount `/api/exams`

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/exams` | P | q: `category`,`type`,`status`,`search` (regex on name, fullName),`page`=1,`limit`=**50** | No default status filter (drafts/pending listed publicly unless `status=published`). Excludes `image_base64,syllabusTopics,previousCutoffs,patternSections,faqs,about`. | `{success,data,total,page,totalPages}` | :8; exam:22 |
| GET | `/api/exams/slug/:slug` | P | - | any status | `{success,data}`; 404 | :9; exam:39 |
| GET | `/api/exams/pending/approvals` | A | - | `approvalStatus:'pending', createdByType:'agent'`, populate `createdByAgent` (name,email) | `{success,data,total}` | :12; exam:101 |
| POST | `/api/exams` | A | b: required `name,type,category` | slug = body.slug or slugified name; dup -> suffix `-NNNN`. `createdBy=admin name`. | 201 `{success,message:'Exam created',data}` | :13; exam:8 |
| POST | `/api/exams/bulk` | A | b: `exams[]` | upsert-by-slug as courses bulk | `{success,message,data:{created,updated,failed[]}}` | :14; exam:120 |
| GET | `/api/exams/id/:id` | A | - | | `{success,data}` | :15; exam:48 |
| PUT | `/api/exams/:id` | A | raw body | slug regenerated if name changed and no slug sent | `{success,message:'Exam updated',data}` | :16; exam:57 |
| PATCH | `/api/exams/:id/status` | A | b: `status`,`approvalStatus`,`reason` | `approvalStatus:'approved'` also forces `status='published'`, `approvedBy`,`approvedAt`,`publishedAt`, and increments agent `stats.examsApproved` for agent-created exams; `'rejected'` stores `rejectionReason`,`rejectedAt`. | `{success,message:'Status updated',data}` | :17; exam:69 |
| DELETE | `/api/exams/:id` | A | - | hard delete | `{success,message}` | :18; exam:111 |
| GET | `/api/exams/:slug` | P | - | same as `/slug/:slug`, declared last | `{success,data}` | :21; exam:39 |

Exam enums: `status` published/draft (default draft); `approvalStatus` pending/approved/rejected (default pending); `type` National/State/University/International; `category` Engineering..Other (`models/Exam.js:103-108`).

### 2.8 blog.routes.js - mount `/api/blogs`

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/blogs/pending/approvals` | A | - | `approvalStatus:'pending', createdByType:'agent'`, populate `createdByAgent` | `{success,data,total}` | :20; blog:162 |
| GET | `/api/blogs/id/:id` | A | - | | `{success,data}` | :21; blog:92 |
| POST | `/api/blogs/agent/create` | AG+perm `blog:create` | b: `title,excerpt,content,category` required + rest | Agent blog: `approvalStatus='pending'`, `createdBy=agent name`, `createdByType='agent'`, `createdByAgent=agent id`, no `publishedAt`; increments `stats.blogsCreated`. | 201 `{success,message:'Blog submitted for approval...',data}` | :24; blog:8 |
| GET | `/api/blogs/agent/my-blogs` | AG (no perm check) | - | own blogs, fields `title slug category approvalStatus createdAt publishedAt rejectionReason` | `{success,data,total}` | :25; blog:174 |
| PUT | `/api/blogs/agent/:id` | AG+perm `blog:update` | raw body | Same `updateBlog` as admin: **no ownership check and no status pinning** - an agent can edit any blog and set `approvalStatus`/`status` themselves (see section 6). | `{success,message:'Blog updated',data}` | :26; blog:102 |
| GET | `/api/blogs` | P | q: `category`,`status`,`search` (regex on title),`fields=list` (drops `content`),`page`=1,`limit`=25 | `status=all` = no filter; any other `status` = that approvalStatus; none = `approved` only. `.lean()`, sort `-createdAt`. | `{success,data,total,page,totalPages}` | :29; blog:46 |
| GET | `/api/blogs/:slug` | P | p: slug | Matches `slug` OR any `oldSlugs` entry (old links keep working, no redirect info returned). **No approval gate**: returns pending/rejected blogs. Increments `views` ($inc) on every read. | `{success,data}`; 404 | :30; blog:78 |
| POST | `/api/blogs` | A | as agent create | Admin: slug = `createSlug(title)` (lowercase, non-alnum -> `-`, trimmed `-`); 400 if exists; `createdBy:'admin'`; `approvalStatus = body.approvalStatus or 'approved'`; `publishedAt=now`. | 201 `{success,message:'Blog created successfully',data}` | :33; blog:8 |
| PUT | `/api/blogs/:id` | A | raw body; optional `slug`, `regenerateSlug:true` | Slug is NOT changed on title edit. Only when `slug` or `regenerateSlug===true` is sent: new slug computed, 400 if clashing, previous slug pushed to `oldSlugs`. | `{success,message:'Blog updated',data}` | :34; blog:102 |
| PATCH | `/api/blogs/:id/status` | A | b: `status` in pending/approved/rejected, `reason` | approved -> `publishedAt=now`, `approvedBy`, `approvedAt`; rejected -> `rejectionReason`,`rejectedAt`. No agent-stat increment here. | `{success,message:'Blog approved',data}` | :35; blog:137 |
| DELETE | `/api/blogs/:id` | A | - | hard delete | `{success,message}` | :36; blog:185 |

Blog category enum (15 values, `models/Blog.js:39`); `approvalStatus` default `pending`.

### 2.9 qna.routes.js - mount `/api/qna` (non-GET counted by `publicWriteLimiter`)

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/qna` | P; limiter (no recaptcha) | b: `question`,`askedBy` required, rest of QnA doc | Creates with model default `approvalStatus` (pending). | 201 `{success,message:'Question submitted!...',data}` | :8; qna:4 |
| GET | `/api/qna` | P | q: `collegeSlug`,`stream` ('All' ignored),`status`,`search` (regex question/answer/college),`page`=1,`limit`=25,`admin=true` | Public: forces `approvalStatus:'approved'` AND `answer != ''`. `admin=true` (a plain query flag, NOT authenticated) lifts both filters and honours `status`. | `{success,data,total,page,totalPages}` | :9; qna:15 |
| GET | `/api/qna/stats` | A | - | | `{success,data:{total,pending,approved,rejected,unanswered}}` | :10; qna:109 |
| GET | `/api/qna/:id` | P | - | any status | `{success,data}`; 404 `{success:false,message:'Not found'}` | :11; qna:45 |
| POST | `/api/qna/bulk` | A | b: `qnas[]` | each requires question+askedBy; default `approvalStatus:'approved'` | `{success,message,data:{created,failed:[{q,reason}]}}` | :14; qna:90 |
| PATCH | `/api/qna/:id/status` | A | b: `status` (enum),`answer`,`answeredBy` | `answeredAt=now` only when approved AND answer non-empty. | `{success,message:'Q&A approved',data}` | :15; qna:54 |
| PUT | `/api/qna/:id` | A | raw body | | `{success,message:'Updated',data}` | :16; qna:72 |
| DELETE | `/api/qna/:id` | A | - | | `{success,message:'Deleted'}` | :17; qna:81 |

### 2.10 alumni.routes.js - mount `/api/alumni` (NOT rate limited)

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/alumni` | P | b: required `name,email,collegeId,collegeName,graduationYear,currentRole,company` (+location, linkedin, photo, message) | Creates, default `approvalStatus:'pending'`. | 201 `{success,message:'Alumni submitted for approval',data}` | :7; alumni:3 |
| GET | `/api/alumni` | P | q: `collegeId`,`status` (honoured publicly),`page`=1,`limit`=25 | default `approved`; populate `collegeId` -> `{name,slug}`; sort `-graduationYear`. | `{success,data,total,page,totalPages}` | :8; alumni:16 |
| PATCH | `/api/alumni/:id/status` | A | b: `status` enum | | `{success,message:'Alumni approved',data}` | :9; alumni:34 |
| DELETE | `/api/alumni/:id` | A | - | | `{success,message}` | :10; alumni:48 |

### 2.11 agent.routes.js - mount `/api/agents` (admin CRUD of agents + agent self)

`/api/agents/login` is rate limited by `authLimiter` (20/15 min).

| Method | Path | Auth | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/agents/login` | P; `authLimiter` | b: `email`,`password` | No validator. Rejects inactive; sets `lastLogin`; JWT `{id,type:'agent'}` exp `JWT_EXPIRE` or 7d. | 200 `{success,token,data:{id,name,email,role,customRoleName,customPermissions,permissions[],isActive,stats}}`; 401 `{success,false,message:'Invalid credentials'/'Account deactivated'}` | :19; agent:52 |
| POST | `/api/agents` | A | b: `name,email,password,role`(default `college_manager`),`customPermissions`,`customRoleName` | 400 if email exists; custom perms stored only when role=`custom`; `createdBy=admin id`. No password-length check here (model has none for Agent). | 201 `{success,message,data:{id,name,email,role,isActive}}` | :23; agent:14 |
| GET | `/api/agents` | A | - | all agents sans password, `-createdAt`, no pagination | `{success,data}` | :24; agent:99 |
| GET | `/api/agents/:id` | A | - | | `{success,data}` | :25; agent:111 |
| PUT | `/api/agents/:id` | A | b: `name,role,customPermissions,customRoleName,isActive` | partial update via `save()` | `{success,message,data:agent}` | :26; agent:126 |
| PUT | `/api/agents/:id/password` | A | b: `password` (>=6) | hash via pre-save | `{success,message}` | :27; agent:220 |
| DELETE | `/api/agents/:id` | A | - | hard delete; leads/colleges referencing the agent are left dangling | `{success,message}` | :28; agent:156 |
| GET | `/api/agents/me/profile` | AG | - | | `{success,data:{id,name,email,role,customRoleName,customPermissions,permissions[],stats,isActive,lastLogin}}` | :31; agent:171 |
| POST | `/api/agents/me/stats` | AG | b: `type` college/blog/course/exam, `action` create/update | `$inc` one counter (client-reported, trust-based) | `{success:true}` | :32; agent:199 |

Agent roles (`models/Agent.js:158`): super_admin, college_manager, blog_manager, content_manager, full_access, lead_manager, sales_person, custom. Permission strings: `{college,blog,course,exam}:{create,read,update,delete,publish,approve}`, `lead:{read,update,assign,followup}`, `agent:{read,create,update,delete}` (`Agent.js:5-50`). Role-to-permission tables are code constants (`Agent.js:53-136`); only some permissions are actually enforced (`college:*`, `exam:*`, `blog:create`, `blog:update`).

### 2.12 agent.college.routes.js - mount `/api/agent` (all routes: `protectAgent` via `router.use` then permission)

| Method | Path | Perm | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/agent/colleges` | `college:create` | b: college doc; required `name,city,about`; `submitForApproval` (default true; `false` = save draft) | Slug via college `createSlug`; 400 if exists; strips `isFeatured,isRecommended,approvedBy,approvedAt`; status `pending_approval` or `draft`; `createdBy=agent id`,`createdByType='agent'`; increments `stats.collegesCreated` only if submitted. | 201 `{success,message,data}` | :17; agent.college:6 |
| POST | `/api/agent/colleges/bulk-upload` | `college:create` | b: `colleges[]` | each forced `pending_approval`; **does not strip `isFeatured/isRecommended/approvedBy/...` (mass-assignment gap)**; increments `collegesCreated` by successes. | 201 `{success,message,data:{total,success,failed,errors:[{name,error}]}}` | :18; :70 |
| GET | `/api/agent/colleges` | `college:read` | - | own colleges, `name city stream status createdAt updatedAt`, `-createdAt`, no pagination | `{success,data,total}` | :19; :151 |
| GET | `/api/agent/colleges/:id` | `college:read` | - | own only (`_id`+`createdBy`) | `{success,data}`; 404 | :20; :171 |
| PUT | `/api/agent/colleges/:id` | `college:update` | raw body (sensitive keys stripped), `submitForApproval===true` | 400 if currently `published`. Strips `submitForApproval,status,createdBy,createdByType,isFeatured,isRecommended,approvedBy,approvedAt,rejectedBy,rejectionReason,_id,id,__v,createdAt`. New status = `pending_approval` if `submitForApproval===true` else `draft` (NOTE: any PUT without the flag drops a `rejected`/`pending_approval` college back to `draft`). Slug regenerated if name changed. | `{success,message,data}` | :21; :187 |
| DELETE | `/api/agent/colleges/:id` | `college:delete` | - | own only; 400 if published; hard delete | `{success,message}` | :22; :246 |

### 2.13 agent.exam.routes.js - mount `/api/agent`

| Method | Path | Perm | Reads | Behaviour | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/agent/exams` | `exam:create` | b: required `name,type,category` | status `draft`, `approvalStatus:'pending'`, `createdBy=agent name`, `createdByAgent`; 400 if slug exists; `stats.examsCreated++`. | 201 `{success,message,data}` | :17; agent.exam:6 |
| POST | `/api/agent/exams/bulk-upload` | `exam:create` | b: `exams[]` | same per item | 201 `{success,message,data:{total,success,failed,errors}}` | :18; :55 |
| GET | `/api/agent/exams` | `exam:read` | - | own, `name slug type category status approvalStatus createdAt rejectionReason` | `{success,data,total}` | :19; :137 |
| GET | `/api/agent/exams/:id` | `exam:read` | - | own | `{success,data}` | :20; :157 |
| PUT | `/api/agent/exams/:id` | `exam:update` | raw body | 400 if published; strips status/ownership/approval fields; **always resets `approvalStatus='pending'`** and unsets rejection fields. | `{success,message:'Exam updated and resubmitted for approval',data}` | :21; :173 |
| DELETE | `/api/agent/exams/:id` | `exam:delete` | - | own, 400 if published | `{success,message}` | :22; :228 |

(There is no agent course routing, although agents have `course:*` permissions and a `coursesCreated` counter.)

### 2.14 student.routes.js - mount `/api/students`

`POST /register` and `POST /login` are limited by `authLimiter`. `POST /google` is NOT. All `/me/*` routes use `studentProtect`. Student JWT: `{id,role:'student'}`, expiry fixed **30d** (`student.controller.js:10`). The re-implementation must keep the unusual response keys below (no uniform `data` wrapper).

| Method | Path | Auth | Reads | Behaviour / side effects | Success response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/students/register` | P; `authLimiter` | b: `name,email,password` required; `phone,stream,city,class_level,utm_source,utm_medium,utm_campaign,referrer` | 400 if email exists. Creates local Student. No email verification, no welcome email. | 201 `{success,message,token,student:{sanitized}}` | :26; stu:13 |
| POST | `/api/students/login` | P; `authLimiter` | b: `email,password` | Google-only account without password -> 400 "Please login with Google". Updates lastLogin. | `{success,message,token,student}` | :27; stu:29 |
| POST | `/api/students/google` | P (no limiter) | b: `credential`, `userInfo` | Treats `credential` as a Google OAuth **access token** and calls `https://www.googleapis.com/oauth2/v3/userinfo`. **If that fails, trusts client-supplied `userInfo.{sub,email,name,picture}` without verification** (account takeover; see section 6). Finds by `googleId` OR `email`; links Google to an existing local account silently; else creates (`isVerified:true`). | `{success,message,token,student}`; 401 'Invalid Google token' | :28; stu:46 |
| GET | `/api/students/profile/:username` | P | p: username | Public profile subset: `name username bio course college graduationYear skills achievements googleAvatar avatar isVerified stream city createdAt profileViews`; increments `profileViews`. | `{success,student}` | :29; stu:105 |
| GET | `/api/students/me` | S | - | Full student doc (incl. documents data URLs, notifications read ids, etc.) | `{success,student}` | :32; stu:74 |
| PUT | `/api/students/me` | S | b whitelist: `name,phone,city,stream,class_level,dob,bio,course,college,graduationYear,skills,achievements,avatar`, `username` | Username lowercased, must be unique (400 'Username already taken'). | `{success,message,student}` | :33; stu:82 |
| GET | `/api/students/me/saved` | S | - | | `{success,savedCollegeSlugs:[...]}` | :34; stu:131 |
| POST | `/api/students/me/save/:slug` | S | - | TOGGLE save | `{success,action:'saved' or 'unsaved',savedCollegeSlugs}` | :35; stu:118 |
| GET | `/api/students/me/compare` | S | - | | `{success,compareList}` | :36; stu:168 |
| POST | `/api/students/me/compare/:slug` | S | - | max 3; 400 "up to 3"; duplicate returns 200 with message | `{success,compareList[,message]}` | :37; stu:139 |
| DELETE | `/api/students/me/compare/:slug` | S | - | | `{success,compareList}` | :38; stu:151 |
| DELETE | `/api/students/me/compare` | S | - | clear | `{success,compareList:[]}` | :39; stu:161 |
| POST | `/api/students/me/view/:slug` | S | - | prepends to `viewedColleges` (max 50, no dup) | `{success:true}` | :40; stu:176 |
| POST | `/api/students/me/pg/:slug` | S | - | TOGGLE saved PG | `{success,action,savedPGs}` | :41; stu:190 |
| GET | `/api/students/me/notifications` | S | - | Notifications with `isActive`, audience in all / student=me / stream=mine / city=mine; sort `-createdAt`, limit 40; `read` flag from `readNotifications`. | `{success,data:[notification+read],unreadCount}` | :44; stu:215 |
| POST | `/api/students/me/notifications/read` | S | - | marks ALL currently matching as read (`$addToSet`) | `{success,unreadCount:0}` | :45; stu:227 |
| GET | `/api/students/me/applications` | S | - | | `{success,data:[application]}` | :48; stu:239 |
| POST | `/api/students/me/applications` | S | b: `collegeSlug` req,`collegeName,status,deadline,notes` | 400 if slug already tracked; `unshift`; status enum interested/applied/admitted/enrolled/rejected | 201 `{success,message,data:[applications]}` | :49; stu:246 |
| PUT | `/api/students/me/applications/:appId` | S | b: `status,deadline,notes` | subdoc id | `{success,message,data:[applications]}` | :50; stu:266 |
| DELETE | `/api/students/me/applications/:appId` | S | - | | `{success,message,data:[applications]}` | :51; stu:280 |
| GET | `/api/students/me/recommendations` | S | - | up to 8 published colleges in student's stream (excluding saved) ranked `isFeatured,rating`, topped up with global top-rated if <4. Fields `name slug stream city type naac_grade nirf_rank fees_min fees_max avg_placement highest_pkg rating logo_base64 isFeatured`. | `{success,data:[college]}` | :54; stu:290 |
| GET | `/api/students/me/reviews` | S | - | | `{success,data:[review]}` | :57; stu:340 |
| POST | `/api/students/me/reviews` | S | b: `college_slug`/`collegeSlug`,`rating`,`comment`(>=10),`title,pros,cons,course,year` | one review per student per college (400); pending moderation | 201 `{success,message,data}` | :58; stu:315 |
| GET | `/api/students/me/checklist` | S | - | | `{success,data:[item]}` | :61; stu:348 |
| PUT | `/api/students/me/checklist` | S | b: `checklist[]` | replaces; max 50 items, text<=200 chars | `{success,data}` | :62; stu:355 |
| GET | `/api/students/me/predictions` | S | - | | `{success,data}` | :65; stu:386 |
| POST | `/api/students/me/predictions` | S | b: `exam,score,category,top[]` | prepend, keeps newest 20, `top` max 10 `{slug,name,probability}` | 201 `{success,message,data}` | :66; stu:370 |
| DELETE | `/api/students/me/predictions/:predId` | S | - | | `{success,data}` | :67; stu:393 |
| GET | `/api/students/me/recently-viewed` | S | - | first 12 viewed slugs, published only, order preserved; fields `name slug stream city naac_grade rating logo_base64` | `{success,data}` | :70; stu:403 |
| GET | `/api/students/me/scholarships` | S | - | flattens `scholarships[]` of up to 200 published colleges (student's stream first), top 60 | `{success,data,saved:[...]}` | :73; stu:416 |
| POST | `/api/students/me/scholarships/save` | S | b: `name,collegeSlug` req,`collegeName,amount,provider,eligibility` | TOGGLE | `{success,data,action}` | :74; stu:434 |
| GET | `/api/students/me/calendar` | S | - | custom events + application deadlines (synthesised, `custom:false`), sorted by date | `{success,data:[{_id?,title,date,type,notes?,custom,collegeSlug?}]}` | :77; stu:448 |
| POST | `/api/students/me/calendar` | S | b: `title,date` req,`type`(default custom),`notes` | | 201 `{success,data:[events]}` | :78; stu:465 |
| DELETE | `/api/students/me/calendar/:eventId` | S | - | | `{success,data}` | :79; stu:476 |
| GET | `/api/students/me/documents` | S | - | document locker; files are **base64 data URLs stored inside the student doc** | `{success,data}` | :82; stu:486 |
| POST | `/api/students/me/documents` | S | b: `name,dataUrl` req,`type,size` | limit 15 docs, 400 if `size>3MB` (client-reported); whole body subject to 50 MB JSON limit | 201 `{success,data}` | :83; stu:493 |
| DELETE | `/api/students/me/documents/:docId` | S | - | | `{success,data}` | :84; stu:506 |
| GET | `/api/students/me/counselling` | S | - | Leads matching student's phone OR email (max 30), fields `bookingRef status source preferred_date preferred_time collegeInterest message createdAt pipelineStatus` | `{success,data}` | :87; stu:516 |
| GET | `/api/students/all` | A+ | q: `page`=1,`limit`=20,`stream`,`search` (regex name/email/phone),`provider` | | `{success,data,total,page,totalPages}` | :90; stu:556 |
| GET | `/api/students/applications/overview` | A+ | - | aggregation over all students' applications | `{success,data:[{_id:{slug,name},total,interested,applied,admitted,enrolled}],statusTotals:[{_id,count}]}` (top 100 colleges) | :91; stu:530 |

`sanitize()` (student.controller.js:571) returns exactly: `_id,name,email,phone,stream,city,class_level,authProvider,googleAvatar,avatar,username,bio,course,college,graduationYear,skills,achievements,isVerified,savedCollegeSlugs,compareList,savedPGs,viewedColleges,applications,createdAt`.

### 2.15 testimonial.routes.js - mount `/api/testimonials`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/testimonials` | P | - | `isActive:true`, sort `order:1, createdAt:-1` | `{success,data}` | :11; testi:4 |
| GET | `/api/testimonials/admin/all` | A+ | - | all | `{success,data,total}` | :14; :14 |
| POST | `/api/testimonials/seed` | A+ | - | If collection empty inserts 6 **fabricated Pune testimonials** (hard-coded names/quotes). Do NOT port (see section 6). | `{success,message,count}` | :15; :55 |
| POST | `/api/testimonials` | A+ | raw body | create | 201 `{success,data}` | :16; :24 |
| PUT | `/api/testimonials/:id` | A+ | raw body | validators on | `{success,data}`; 404 | :17; :34 |
| DELETE | `/api/testimonials/:id` | A+ | - | always `{success,message:'Deleted'}` even if missing | | :18; :45 |

(Handler lines in testimonial.controller.js.)

### 2.16 hero.routes.js - mount `/api/hero`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/hero` | P | - | `isActive:true`, sort `order:1,createdAt:-1`; docs contain `image_base64` (inline base64 image) | `{success,data}` | :11; hero:4 |
| GET | `/api/hero/admin/all` | A+ | - | | `{success,data,total}` | :14; :14 |
| POST | `/api/hero` | A+ | raw body | | 201 `{success,data}` | :15; :24 |
| PUT | `/api/hero/reorder` | A+ | b: `order:[{id,order}]` | parallel updates; declared BEFORE `/:id` | `{success,message:'Reordered'}` | :16; :60 |
| PUT | `/api/hero/:id` | A+ | raw body | | `{success,data}`; 404 | :17; :34 |
| DELETE | `/api/hero/:id` | A+ | - | 404 if missing | `{success,message:'Deleted'}` | :18; :45 |

### 2.17 siteBanner.routes.js - mount `/api/site-banners`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/site-banners` | P | - | Always returns every slot key (`detail_1,detail_2,detail_3,home_after_courses,home_after_faq`) with `[]` default; banners without `url` filtered out. | `{success,data:{<slot>:[{url,link}]}}` | :7; siteBanner:9 |
| PUT | `/api/site-banners/:slot` | A+ | p: slot (400 if not one of the 5); b: `banners:[{url,link?}]` | Upsert replaces whole slide list; rows without url dropped. | `{success,data:doc}` | :10; :28 |

### 2.18 news.routes.js - mount `/api/news`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/news/college/:slug` | P | p: slug; q: `limit` (default 8, max 20) | 404 if college slug unknown. Reads `NewsCache` (key=slug); fresh if <6 h. Else queries **Google News RSS** (`news.google.com/rss/search?q=...&hl=en-IN&gl=IN&ceid=IN:en`, 8 s timeout, UA `Mozilla/5.0 (compatible; CollegePuneBot/1.0)`), query = `"<name>" OR "<short_name> <city or 'Pune'>"`, relevance-filters headlines (shortName whole-word or >=2 distinctive name tokens), drops items older than ~24 months, dedupes by normalised title, sorts newest first, stores up to 20. On fetch failure serves stale cache. Always 200 JSON except unknown slug. | `{success,cached,data:[{title,link,source,publishedAt}]}` (+`stale:true` on failure) | :6; news:163 |

### 2.19 experienceVideo.routes.js - mount `/api/experience-videos`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/experience-videos` | P | - | `isActive:true`, sort `order:1,createdAt:1` | `{success,data}` | :11; ev:49 |
| GET | `/api/experience-videos/admin/all` | A+ | - | | `{success,data,total}` | :14; :59 |
| POST | `/api/experience-videos` | A+ | b: `source` ('upload' or 'youtube') required; `youtubeUrl`/`youtubeId`, `videoUrl`, `thumbnailUrl`, `title`,... | YouTube: extracts 11-char id from watch/youtu.be/embed/shorts/live URL or bare id (400 if unparseable), clears `videoUrl`, default thumbnail `https://img.youtube.com/vi/<id>/maxresdefault.jpg`. Upload: `videoUrl` required. | 201 `{success,data}`; 400 `{success,message}` | :15; :69 |
| PUT | `/api/experience-videos/reorder` | A+ | b: `order:[{id,order}]` (400 if not array) | before `/:id` | `{success,message:'Reordered'}` | :16; :102 |
| PUT | `/api/experience-videos/:id` | A+ | raw body | source validation only when `source` present | `{success,data}`; 404 | :17; :79 |
| DELETE | `/api/experience-videos/:id` | A+ | - | no 404 | `{success,message:'Deleted'}` | :18; :92 |

### 2.20 online.routes.js - mount `/api/online` (online universities/degrees vertical; admin routes declared before wildcards)

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/online/settings` | P | - | singleton `OnlineSettings`, created on demand | `{success,data}` | :15; oc:132 |
| PUT | `/api/online/settings` | A+ | raw body (minus `_id`) | upsert singleton | `{success,data}` | :16; oc:142 |
| GET | `/api/online/content/:resource/admin/all` | A+ | p: resource in certifications/testimonials/faqs/steps (else 404 'Unknown resource') | all rows, sort `order,createdAt` | `{success,data,total}` | :20; oc:39 |
| POST | `/api/online/content/:resource/bulk` | A+ | b: array or `{items:[]}` | certifications: upsert by slug (from `title`); others plain create; per-row results | `{success,created,failed,results:[{index,ok,id,slug?|error}]}` | :21; oc:100 |
| GET | `/api/online/content/:resource` | P | - | `isActive:true` rows | `{success,data}` | :22; oc:27 |
| POST | `/api/online/content/:resource` | A+ | raw body | slug auto-derived for certifications; E11000 -> 400 'That slug already exists' | 201 `{success,data}` | :23; oc:59 |
| PUT | `/api/online/content/:resource/:id` | A+ | raw body | | `{success,data}`; 404 | :24; oc:71 |
| DELETE | `/api/online/content/:resource/:id` | A+ | - | | `{success,message:'Deleted'}` | :25; oc:84 |
| GET | `/api/online/courses/admin/all` | A+ | - | | `{success,data,total}` | :28; online:235 |
| GET | `/api/online/courses/admin/:id` | A+ | - | | `{success,data}` | :29; online:279 |
| POST | `/api/online/courses/bulk` | A+ | b: array or `{items}` | upsert by slug; per-row | `{success,created,failed,results}` | :30; online:330 |
| GET | `/api/online/courses` | P | - | active courses + live `university_count` (published universities offering it) | `{success,data:[course+university_count]}` | :31; online:202 |
| GET | `/api/online/courses/:slug` | P | - | course + all published universities offering it | `{success,data:{course,universities}}` | :32; online:219 |
| POST | `/api/online/courses` | A+ | raw body | slug = slugify(slug or name) | 201 `{success,data}` | :33; online:244 |
| PUT | `/api/online/courses/:id` | A+ | raw body | | `{success,data}` | :34; online:256 |
| DELETE | `/api/online/courses/:id` | A+ | - | | `{success,message}` | :35; online:269 |
| GET | `/api/online/universities/admin/all` | A+ | - | includes drafts | `{success,data,total}` | :38; online:147 |
| GET | `/api/online/universities/admin/:id` | A+ | - | | `{success,data}` | :39; online:157 |
| POST | `/api/online/universities/bulk` | A+ | b: array or `{items}` | upsert by slug; computes fee range | `{success,created,failed,results}` | :40; online:318 |
| GET | `/api/online/universities/filters` | P | - | chip counts via aggregation: `courses[{slug,name,count}]`, `levels[{level,count}]`, `ratings[{rating:4,count},{rating:3,count}]`, `pune`, `high_in_demand`, `total`, static `feeRanges` (5 bands) | `{success,data:{courses,levels,ratings,pune,high_in_demand,total,feeRanges}}` | :41; online:84 |
| GET | `/api/online/universities` | P | q: `course` (programs.course_slug),`level`,`feesMin`,`feesMax`,`rating` (>=),`pune=true`,`featured=true`,`search` (regex on name),`page`=1,`limit`=24 (**capped at 100**) | published only; sort `is_pune:-1,is_featured:-1,order:1,nirf_rank:1`; fee band matches when `[fees_min,fees_max]` overlaps | `{success,data,total,page,totalPages}` | :42; online:38 |
| GET | `/api/online/universities/:slug` | P | - | published only | `{success,data}`; 404 | :43; online:136 |
| POST | `/api/online/universities` | A+ | raw body | slug slugify; `fees_min/fees_max` recomputed from active `programs[].total_fees` | 201 `{success,data}`; dup slug 400 | :44; online:167 |
| PUT | `/api/online/universities/:id` | A+ | raw body | same payload build | `{success,data}` | :45; online:177 |
| DELETE | `/api/online/universities/:id` | A+ | - | no 404 | `{success,message:'Deleted'}` | :46; online:190 |

(`oc:` = onlineContent.controller.js.) Slugs here use `slugify` (`&`->`and`, non-alnum -> `-`, trimmed). University `status`: draft/published (default draft).

### 2.21 guide.routes.js - mount `/api/guides` (data split across 2 databases, see section 5.5)

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/guides/admin/all` | A+ | - | all guides from both DBs merged (pages-cluster copy wins on slug clash), sorted `order` then `createdAt`; each tagged `_source:'primary' or 'pages'` | `{success,data,total,counts:{primary,pages,pagesConfigured}}` | :11; guide:33 |
| POST | `/api/guides/bulk-upload` | A+ | b: `guides[]`,`mode` ('skip' default or 'overwrite') | per row upsert by `slug`; new rows go to pages cluster (or primary if none) | `{success,message,data:{created:[slug],updated:[slug],skipped:[slug],errors:[{slug,reason}]}}` | :12; guide:80 |
| GET | `/api/guides` | P | - | active guides only, projection `slug category title metaTitle filters order createdAt` (+`_id`,`_source`), merged | `{success,data}` | :15; guide:12 |
| GET | `/api/guides/:slug` | P | - | active only; pages cluster checked first | `{success,data}`; 404 | :16; guide:22 |
| POST | `/api/guides` | A+ | guide doc (slug,title required) | slug must be unique across BOTH DBs (400 'Slug "x" already exists'); stored in pages cluster | 201 `{success,data}` | :19; guide:44 |
| PUT | `/api/guides/:id` | A+ | raw body | finds the DB holding the id; 404 if none | `{success,data}` | :20; guide:57 |
| DELETE | `/api/guides/:id` | A+ | - | | `{success,message:'Deleted'}` | :21; guide:68 |

Guide doc shape: `slug,category,title,metaTitle,metaDescription,breadcrumbLabel,previewText,sections[{type(quickAnswer/paragraph/heading2/heading3/bullets/numbered/table),text,items[],tableHeaders[],tableRows[][]}],stats[{icon,value,label}],filters{stream,type,feesMax,exam,sortBy,keywords[]},isActive,order` (`models/GuidePageContent.js`).

### 2.22 accommodation.routes.js - mount `/api/accommodations` (no limiter on public review)

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/accommodations` | P | q: `area` (regex),`type`,`college` (regex vs `nearColleges[]`),`verified=true`,`minPrice` (priceMin>=),`maxPrice` (priceMax<=),`amenity` (key under `amenities`),`limit`=20,`page`=1 | `active:true` only; sort `verified:-1,rating:-1` | `{success,data,total,page,totalPages}` | :7; acc:4 |
| GET | `/api/accommodations/:slug` | P | - | active only | `{success,data}`; 404 | :8; acc:26 |
| POST | `/api/accommodations/:slug/review` | P (unmoderated, unlimited) | b: `studentName,rating,comment` required | Pushes review straight onto the document and recomputes `rating` (1 dec) and `reviewCount`. Works even on inactive listings. | `{success,message:'Review added!',data:accommodation}` | :9; acc:35 |
| POST | `/api/accommodations` | A+ | raw body | E11000 -> 400 'Slug already exists' | 201 `{success,data}` | :12; acc:52 |
| PUT | `/api/accommodations/:id` | A+ | raw body | | `{success,data}` | :13; acc:62 |
| DELETE | `/api/accommodations/:id` | A+ | - | SOFT: `active=false`; always reports success | `{success,message:'Deleted'}` | :14; acc:70 |

Type enum: `PG (Boys), PG (Girls), PG (Unisex), Hostel, Flat/Sharing`.

### 2.23 upload.routes.js - mount `/api/upload` (multer memory storage; Cloudinary)

| Method | Path | Auth / middleware | Reads | Behaviour / side effects | Response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/upload` | AA; multer single field `image`, 5 MB, mimetype must start `image/` | multipart `image` OR JSON `{image:'data:image/..;base64,...',filename}`; b: `folder` (default `collegepune/misc`, caller-controlled) | **Cloudinary upload** (`resource_type:'image'`, `public_id` = sanitised filename base <=80 chars, `overwrite:false`). | **201 `{success,url,public_id}`** (flat, NOT under `data`) | :24; upload:10 |
| POST | `/api/upload/file` | AA; multer single field `file`, 15 MB, any type | multipart `file` OR JSON `{file:'data:<mime>;base64,..',filename}`; `folder` | Cloudinary `resource_type:'raw'`, `public_id` = sanitised filename <=100 chars (keeps extension), `overwrite:false` | 201 `{success,url,public_id}` | :26; upload:47 |
| GET | `/api/upload/signature` | AA | q: `folder` (default `collegepune/videos`), `resource_type` ('image' else 'video') | Signs `{folder,timestamp}` with Cloudinary secret for direct browser upload (videos). 500 if Cloudinary env unset. | `{success,data:{signature,timestamp,folder,apiKey,cloudName,resourceType,uploadUrl:'https://api.cloudinary.com/v1_1/<cloud>/<type>/upload'}}` | :29; upload:86 |

Error behaviour: multer failures (`File too large`, `Only image files allowed`) are not handled in the route, so they reach the global handler and return **500** `{success:false,message}` (not 400/413).

### 2.24 whatsapp.routes.js - mount `/api/whatsapp`

| Method | Path | Auth | Reads | Behaviour / side effects | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/whatsapp/cron` | C: `?secret=` or `Authorization: Bearer <secret>` compared to `WHATSAPP_CRON_SECRET` or `CRON_SECRET`. **If neither env var is set the endpoint is open.** | - | Sends up to 50 pending WhatsApp messages with `scheduledFor <= now` via Meta Graph API; 3 attempts max then `failed`. Must be called by an EXTERNAL scheduler (no in-process scheduler exists). | `{success,processed,sent,failed}` or `{success,skipped:true,sent:0,failed:0}` when WhatsApp unconfigured; 401 `{success:false,message:'Unauthorized'}` | :8; wa:8 |
| GET | `/api/whatsapp/logs` | A | q: `status`,`page`=1,`limit`=30 | populate `lead` (name phone bookingRef source) | `{success,configured,data,pagination:{page,limit,total,pages}}` | :11; wa:32 |
| POST | `/api/whatsapp/test` | A | b: `phone` req,`template`,`bodyParams[]` | sends a template message; 400 if unconfigured; 502 on Graph error | `{success,providerMessageId,raw}` | :12; wa:60 |

### 2.25 notification.routes.js - mount `/api/notifications` (admin-only management; students read via `/api/students/me/notifications`)

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/notifications` | A | b: `title,message` req; `type` (announcement/deadline/exam/cutoff/result/status/general, default announcement),`link`,`audience` (all/stream/city/student),`stream`,`city`,`student` | Creates broadcast; `stream`/`city`/`student` kept only for the matching audience. **No push/email/WhatsApp fan-out** - purely a DB row read by students on poll. | 201 `{success,message:'Notification sent',data}` | :7; notif:6 |
| GET | `/api/notifications` | A | q: `page`=1,`limit`=30 | | `{success,data,total,page,totalPages}` | :8; notif:33 |
| DELETE | `/api/notifications/:id` | A | - | hard delete | `{success,message}` | :9; notif:51 |

### 2.26 activity.routes.js - mount `/api/activity`

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| POST | `/api/activity` | S | b: `type` in college_view/compare/predictor_use/search/save_college (else 400), `collegeSlug,collegeName,meta` | append-only log | 201 `{success,data}` | :6; act:8 |
| GET | `/api/activity/me` | S | q: `limit` (default 20, max 100) | newest first | `{success,data}` | :7; act:31 |
| GET | `/api/activity/stats` | S | - | aggregation per type | `{success,data:{collegesViewed,totalViews,comparesRun,predictorUses,searches,collegesSaved}}` | :8; act:46 |

### 2.27 collegeLeadApi.routes.js - mount `/api/college-lead-api` (admin management of per-college CRM integrations; `router.use(protect)` at :23)

| Method | Path | Auth | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|---|
| GET | `/api/college-lead-api` | A | q: `search` (escaped regex over collegeName/collegeSlug/apiKey),`status` (all/active/inactive/webhook_on/webhook_off),`page`=1,`limit`=20 (max 100) | sort `-updatedAt`; each item via `toSafeJSON()` (strips `apiSecret`, `webhook.authToken`, `webhook.basicPassword`; adds `webhook.hasAuthToken`,`hasBasicPassword`) | `{success,total,page,pages,data}` | :26; cla:16 |
| GET | `/api/college-lead-api/overview` | A | - | counts + delivery success/fail last 24 h | `{success,data:{totalIntegrations,activeIntegrations,webhookEnabled,delivered24h,failed24h}}` | :27; cla:56 |
| GET | `/api/college-lead-api/available-colleges` | A | q: `search` | colleges (any status) without an integration, max 50 | `{success,data:[{_id,name,slug,city}]}` | :28; cla:90 |
| POST | `/api/college-lead-api` | A | b: `collegeId` req, `contact`, `notes` | 404 college; 400 if already integrated. Generates `apiKey` = `cp_live_`+32 hex, `apiSecret` = `cps_`+48 hex (`crypto.randomBytes`). Secret returned ONLY here and on regenerate/reveal. | 201 `{success,message,data:safeJSON+apiSecret}` | :29; cla:112 |
| POST | `/api/college-lead-api/deliveries/:deliveryId/retry` | A | - | Re-sends webhook with fresh lead data (or stored body for test rows); logs new delivery row; updates stats | `{success,message,data:delivery}` | :32; cla:432 |
| GET | `/api/college-lead-api/:id` | A | - | | `{success,data}` | :35; cla:157 |
| PUT | `/api/college-lead-api/:id` | A | b: `webhook:{url,method,authType,authHeaderName,basicUsername,headers[],fieldMap,timeoutMs,maxRetries,enabled,authToken,basicPassword,clearAuthToken,clearBasicPassword}`, `contact`,`sourceFilter[]`,`ipAllowlist[]`,`notes`,`isActive` | Secrets are write-only (empty = unchanged; explicit clear flags). Cannot enable webhook without URL (400). | `{success,message,data}` | :36; cla:172 |
| PATCH | `/api/college-lead-api/:id/toggle` | A | - | flips `isActive` | `{success,message,data}` | :37; cla:239 |
| POST | `/api/college-lead-api/:id/regenerate` | A | - | new key+secret; old key dead immediately | `{success,message,data+apiSecret}` | :38; cla:262 |
| POST | `/api/college-lead-api/:id/reveal` | A | - | returns key and secret | `{success,data:{apiKey,apiSecret}}` | :39; cla:289 |
| POST | `/api/college-lead-api/:id/test` | A | - | Sends a fake lead (`is_test:true`, name "Test Lead (CollegePune)", phone 9999999999, `test@collegepune.com`) to the college webhook; logs delivery (`isTest`) | `{success,message,data:{ok,statusCode,durationMs,responseBody,error}}` | :40; cla:326 |
| GET | `/api/college-lead-api/:id/deliveries` | A | q: `status` (all/success/failed/skipped),`page`=1,`limit`=25 (max 100) | | `{success,total,page,pages,data}` | :41; cla:399 |
| DELETE | `/api/college-lead-api/:id` | A | - | deletes integration and all its delivery rows | `{success,message}` | :42; cla:307 |

(`cla:` = collegeLeadApi.controller.js.)

### 2.28 collegePartner.routes.js - mount `/api/college-api` (partner API for a college's own CRM)

Middleware chain (`routes/collegePartner.routes.js:40-41`): `partnerLimiter` (120 req / 1 min, keyed by the API key value from `X-API-Key` or Bearer, else normalised IP) then `protectCollegeApi`.
`protectCollegeApi`: key from `X-API-Key` header or `Authorization: Bearer <key>` (NOT query string); 401 `{success:false,message}` missing/invalid; 403 if integration inactive or request IP (`req.ip`, `::ffff:` stripped) not in a non-empty `ipAllowlist`; fire-and-forget `$inc stats.apiCalls` + `stats.lastApiCallAt`. Scope for all lead reads: `collegeSlug == config.collegeSlug OR collegeInterest matches (anchored, case-insens) config.collegeName`.

| Method | Path | Reads | Behaviour | Response | Refs |
|---|---|---|---|---|---|
| GET | `/api/college-api/me` | - | who am I | `{success,data:{college_name,college_slug,is_active,webhook_enabled,total_leads,key_generated_at}}` | :43; cp:50 |
| GET | `/api/college-api/leads` | q: `since` (ISO; 400 if invalid; `createdAt > since`),`from` (>=),`to` (<=),`status`,`source`,`page`=1,`limit`=50 (max 200) | sorted `-createdAt` | `{success,total,page,per_page,pages,data:[publicLead]}` | :44; cp:67 |
| GET | `/api/college-api/leads/:id` | - | 404 if out of scope, 400 on bad id | `{success,data:publicLead}` | :45; cp:123 |
| PATCH | `/api/college-api/leads/:id/status` | b: `pipeline_status` in new/contacted/interested/followup_scheduled/converted/lost (else 400), `note` | sets `pipelineStatus` (does NOT change `status`); pushes note tagged `[<College> CRM]`, `addedBy "<College> (API)"` | `{success,message:'Lead updated',data:publicLead}` | :46; cp:143 |
| GET | `/api/college-api/deliveries` | q: `status`,`page`=1,`limit`=25 (max 100) | own delivery log, fields `status statusCode attempts durationMs error bookingRef createdAt isTest` | `{success,total,page,data}` (no `pages`) | :47; cp:180 |

`publicLead` (snake_case contract, `collegePartner.controller.js:26`): `lead_id,booking_ref,name,phone,email,stream,course,college_name,college_slug,message,preferred_date,preferred_time,source,utm_source,utm_medium,utm_campaign,status,pipeline_status,submitted_at(ISO)`.

**Outbound webhook (push) contract** (`services/collegeLeadApi.service.js`): on every new lead (and on merge for a new college) the backend POSTs (or PUTs) JSON to `config.webhook.url`: `lead_id,booking_ref,name,phone,email,stream,course,college_name,college_slug,message,preferred_date,preferred_time,source,source_url,utm_*,status,submitted_at` (keys optionally renamed via `fieldMap`). Headers: `Content-Type`, `User-Agent: CollegePune-LeadDelivery/1.0`, `X-CollegePune-Key`, `X-CollegePune-College`, `X-CollegePune-Timestamp`, `X-CollegePune-Signature: sha256=<hex HMAC-SHA256(rawBody, apiSecret)>`, plus configured auth (bearer / api_key_header / basic) and custom headers. Timeout `timeoutMs` (default 8000, 1-30 s), retries `maxRetries` (default 3, 0-5) with linear 500 ms x attempt backoff, only on status 0/429/5xx. Skips: no config, inactive, `sourceFilter` mismatch, webhook disabled (counters still incremented). Result persisted to `CollegeLeadDelivery`. Runs inline in the student's request.

### 2.29 debug.routes.js - mount `/api/debug` (ONLY when `NODE_ENV !== 'production'`, `app.js:178`; no auth)

| Method | Path | Behaviour | Response | Refs |
|---|---|---|---|---|
| GET | `/api/debug/mongo-status` | readyState, DB name, host, lead count, model names | `{success,mongoState,databaseName,host,leadCount,models}` | debug:8 |
| POST | `/api/debug/create-test` | creates a Lead "Debug Test" phone 9999999999 | `{success,message,bookingRef,id}` | debug:43 |
| POST | `/api/debug/seed-all` | creates admin `admin@collegedelhi.com` with a hard-coded password literal in source, and 5 Delhi blog posts if absent | `{success,admin,blogs:{added,skipped}}` | debug:71 |

Not part of the production contract; do not port. Note it proves part of this code base was already pointed at CollegeDelhi.

### 2.30 App-level routes (`app.js`)

| Method | Path | Auth | Behaviour | Response | Refs |
|---|---|---|---|---|---|
| GET | `/api/health` | P | Registered AFTER the `/api` DB guard, so it also returns 503 when MongoDB is unreachable (it is a DB-dependent health check). Used by CI deploy verification (`root:.github/workflows/deploy.yml`, polls `https://api.collegepune.tech/api/health`). | 200 `{status:'OK',message:'Server is running',timestamp(ISO),uptime(seconds),environment}` (NO `success` key) | app:269 |
| ANY | `*` | - | 404 | `{success:false,message:'Route <originalUrl> not found'}` | app:280 |

No `/`, no `/api` index, no `/api/cron` route exists (see section 5.4).

---------------------------------------------------------------------

## 3. Response-shape catalogue

### 3.1 Envelopes
1. **Paged list (most public lists)**: `{success:true, data:[...], total, page, totalPages}` - colleges, reviews (+`reviews` alias and `avg`), courses, exams, blogs, qna, alumni, accommodations, notifications (admin), students (admin), online universities (`totalPages` min 1).
2. **Paged list, nested pagination**: `{success, data, pagination:{page,limit,total,pages}}` - admin leads, my leads (+`pipelineStats`), whatsapp logs (+`configured`).
3. **Paged list, flat, snake/other keys**: `{success,total,page,pages,data}` (college-lead-api list/deliveries); `{success,total,page,per_page,pages,data}` (partner leads); `{success,total,page,data}` (partner deliveries).
4. **Unpaged list**: `{success,data}` or `{success,data,total}` (pending approvals, featured, my-*, hero/testimonials/video/admin-all, agents list).
5. **Single object**: `{success,data}`; creates return 201 with the same shape, sometimes plus `message`.
6. **Student endpoints**: named keys instead of `data` for some: `{student}`, `{savedCollegeSlugs}`, `{compareList}`, `{savedPGs}`, `{action}`; arrays elsewhere under `data`.
7. **Admin login**: `{success,message,token,admin:{...}}`; agent login: `{success,token,data:{...}}`; student login: `{success,message,token,student:{...}}`.
8. **Upload**: flat `{success,url,public_id}`; signature: `{success,data:{...}}`.
9. **Bulk results**: courses/exams `{success,message,data:{created,updated,failed:[{name,reason}]}}`; agent bulk `{...,data:{total,success,failed,errors:[{name,error}]}}`; qna `{...,data:{created,failed:[{q,reason}]}}`; guides `{data:{created[],updated[],skipped[],errors[]}}`; online `{success,created,failed,results:[...]}` (top-level, no `data`).
10. **Lead create**: 201 or 200+`duplicate:true` with `{bookingRef,data:{id,name,bookingRef,status,source}}` (also duplicates `bookingRef` at top level).
11. **Health**: `{status,message,timestamp,uptime,environment}` (no `success`).
12. **Stats**: college `{data:{total,published,draft,archived,pendingApproval,featured,courseOfferings,byCity,byStream}}`; lead dashboard keys listed in 2.4; qna/course/activity stats per tables.

### 3.2 Error shapes
- Almost everywhere: `{success:false, message:string}`. Status mix is inconsistent across handlers: many catch blocks return **400** (even for server/cast errors), others **500**. `error.message` from Mongoose is exposed to clients (e.g. CastError text).
- express-validator failures (`/api/auth/login`, `/api/leads`, `/api/counselling`): 400 `{success:false, errors:[{type:'field',value,msg,path,location}]}` (express-validator v7 format, **no `message`**).
- Auth failures: 401 `{success:false,message}`; messages vary by middleware ('Not authorized, no token provided', 'No token provided', 'Invalid token', 'Token expired', 'Token expired. Please login again.', 'Admin not found', 'Account is deactivated', 'Not a student token', 'Student not found', 'Agent not found or inactive', 'Not authorized as agent'). Permission failure: 403 `{success:false,message:'Missing permission: <perm>'}`; `adminOnly` 403 'Access denied. Admin only.'.
- Rate limit: 429 `{success:false,message}` (auth: 'Too many attempts. Please try again in a few minutes.'; public write: 'Too many submissions. Please try again shortly.'; partner: 'Rate limit exceeded - max 120 requests per minute. Please slow down.') plus draft-standard `RateLimit-*` headers.
- reCAPTCHA reject: 403 `{success:false,message:'Your submission looked automated and was blocked. Please try again.'}`.
- DB down: 503 `{success:false,message:'Database unavailable, please retry'}` for every `/api/*` request.
- Global handler (`app.js:288`): Mongoose `ValidationError` -> 400 `{success:false,message:'Validation error',errors:[strings]}`; `err.code===11000` -> 400 `{success:false,message:'<field> already exists'}`; `JsonWebTokenError` -> 401 'Invalid token'; `TokenExpiredError` -> 401 'Token expired. Please login again.'; else `err.status or 500` `{success:false,message:err.message or 'Internal Server Error'}` plus `stack` only when `NODE_ENV==='development'`. Body-parser errors (malformed JSON, >50 MB) and the CORS rejection error also land here (CORS rejection = 500 with message 'Origin X not allowed by CORS').
- 404 unknown route: `{success:false,message:'Route <url> not found'}`.

### 3.3 Field naming
Mixed conventions in one API: snake_case for college/exam data (`short_name`,`fees_min`,`image_base64`,`review_count`), camelCase for workflow/auth fields (`approvalStatus`,`isFeatured`,`createdByType`,`collegeSlug`), snake_case in partner API, `preferred_date/preferred_time` in leads. Frontends already depend on these exact names.

---------------------------------------------------------------------

## 4. Middleware, config, environment

### 4.1 Bootstrap
- `root:server.js` (10 lines): `require('./src/app')`, `dotenv.config()`, `app.listen(process.env.PORT || 5000)`; logs port and `NODE_ENV`. No graceful shutdown, no HTTPS, no cluster.
- `app.js` builds Express, `module.exports = app`. `dotenv.config()` also at `app.js:8`.
- `app.set('trust proxy', 1)` (`app.js:49`): one nginx hop; `req.ip` is used for rate-limit keys, lead `ipAddress`, partner IP allowlist.
- `connectDB()` called at startup un-awaited (`app.js:63`); no `.catch`, so an exhausted-retry failure is an unhandled rejection. Then a per-request guard (below).
- Deployment evidence: PM2 on a VPS behind nginx (`db.js:19-24`, `root:.github/workflows/deploy.yml`: ssh, `git reset --hard`, `npm ci --omit=dev`, `pm2 restart backend`); API host `api.collegepune.tech`; `root:vercel.json` is a legacy serverless config (still present; routes all to `server.js`).

### 4.2 Middleware order (`app.js`)
1. `cors(...)` (66) 2. `helmet({crossOriginResourcePolicy:{policy:'cross-origin'}})` (129) 3. `morgan('dev')` (132) 4. `express.json({limit:'50mb'})` and `express.urlencoded({extended:true,limit:'50mb'})` (133-134) 5. `cookieParser()` (135) 6. rate limiters (158-159) 7. `/api` DB guard (164) 8. routers (178-266) 9. health (269) 10. 404 (280) 11. error handler (288).

### 4.3 CORS (`app.js:66-126`)
- Credentials true; methods GET, POST, PUT, DELETE, OPTIONS, PATCH; allowed request headers ONLY `Content-Type, Authorization, X-Requested-With, Accept` (so a browser cannot send `X-API-Key` cross-origin; the partner API is server-to-server in practice); exposed `Content-Length, X-Requested-With`.
- Origin function: no Origin header (curl, server-to-server, mobile) allowed. Allowed list: `http://localhost:3000|3001|5000`, `https://collegepune.com`, `https://www.collegepune.com`, `http://collegepune.com`, `http://www.collegepune.com`, `https://collegepune.tech`, `https://www.collegepune.tech`, `http://193.203.161.46`, `http://193.203.161.46:8080`, `https://college-pune.vercel.app`, `https://college-pune-admin.vercel.app`, `https://college-pune-ravi-yadav-admin-panel.vercel.app`, `https://college-dummy-frontend-kqqx.vercel.app`, `https://college-dummy-frontend.vercel.app`; regexes: `https://college-pune(-[a-z0-9-]+)?.vercel.app`, `https://college-dummy-frontend(-[a-z0-9-]+)?.vercel.app`, and any `http://localhost|127.0.0.1(:port)`. Everything else: logs 'CORS blocked origin' and errors (500 via global handler).
- Re-implementation must replace the whole list with CollegeDelhi front-end and admin origins, keep `credentials:true`, and add `X-API-Key` to allowed headers only if browser access to the partner API is ever needed.

### 4.4 Authentication details
- All three principals share one `JWT_SECRET` (HS256 default), sent as `Authorization: Bearer <jwt>`; **no cookies are ever set** (cookie-parser is mounted but unused; no `res.cookie`, no `req.cookies`, no CSRF).
- Admin token: payload `{id}`; expiry `JWT_EXPIRE` (default `7d`); `protect` looks up Admin by id, rejects missing or `isActive:false`; it does NOT inspect token type/role (a token only works if the id exists in the Admin collection). `adminOnly` checks `req.admin.role==='admin'`, and the Admin schema enum is only `['admin']`, so `adminOnly` is redundant: there is a single admin role.
- Agent token: `{id,type:'agent'}`, expiry `JWT_EXPIRE` or 7d; `protectAgent` requires `type==='agent'`, loads Agent (no password), requires `isActive`.
- Student token: `{id,role:'student'}`, fixed 30d; requires `role==='student'`, student exists and `isActive`.
- `protectAdminOrAgent`: agent if `decoded.type==='agent'` else treated as admin id.
- Edge bug in `protect`/`protectAgent`: a header like `Bearer` with no token can send two responses (second one throws "headers already sent"); behaviour to normalise, not replicate.
- Passwords: bcryptjs, cost 10, hashed in Mongoose pre-save hooks (Admin, Agent, Student). Admin min length 6; student min 6 (schema); agent: no schema minlength, 6 enforced only on password-reset endpoint. No password-reset / forgot-password / email-verification / refresh-token / token-revocation endpoints exist anywhere.
- API key (partner): stored plaintext in `CollegeLeadApi.apiKey` and looked up by equality; per-college IP allowlist optional.

### 4.5 Rate limits (all in-memory `express-rate-limit`, per process, `standardHeaders:true`, `legacyHeaders:false`)
| Limiter | Window / max | Applies to (prefix match, all methods unless noted) | Refs |
|---|---|---|---|
| `authLimiter` | 15 min / 20 | `/api/auth/login`, `/api/students/login`, `/api/students/register`, `/api/agents/login` (NOT `/api/students/google`) | app:141,158 |
| `publicWriteLimiter` | 10 min / 30, `skip` GET | `/api/leads`, `/api/counselling`, `/api/reviews`, `/api/qna` (every non-GET under these prefixes, including admin lead PUT/POST/DELETE and bulk actions) | app:149,159 |
| `partnerLimiter` | 1 min / 120, key = API key or IP (IPv6 /64 normalised) | `/api/college-api/*` | routes/collegePartner.routes.js:23 |
Not limited: `/api/alumni` POST, `/api/accommodations/:slug/review`, `/api/students/google`, uploads, `/api/whatsapp/cron`.

### 4.6 DB guard and Mongo config
- `app.use('/api', ...)` (`app.js:164`) awaits `connectDB()` on every request; failure -> 503 JSON above.
- `config/db.js`: `mongoose.connect(MONGO_URI, {maxPoolSize:50,minPoolSize:5,serverSelectionTimeoutMS:8000,socketTimeoutMS:45000,connectTimeoutMS:8000,retryWrites:true,bufferCommands:true,family:4,autoIndex:false})`; 3 attempts, backoff 300/600 ms; connection cached on `global._mongoConn`.
- **`autoIndex:false`**: unique indexes (`College.slug`, `Lead.phone`, `Lead.bookingRef`, `Blog.slug`, emails...) are NOT created by the app; the unique `Lead.phone` index requires `root:scripts/dedupe-leads.js` (`Lead.js:226-231`). Whether production actually has them cannot be determined from the code. A PostgreSQL port must enforce these uniques in DDL.
- `config/pagesDb.js`: optional second connection (`PAGES_MONGO_URI`, pool 5) used only by guides; absent -> primary only.

### 4.7 Body, upload, and size limits
JSON and urlencoded 50 MB (images and documents are sent as base64 data URLs in JSON in several places: `image_base64`, `logo_base64`, hero `image_base64`, student `documents[].dataUrl`, upload JSON fallback). Multer: images 5 MB, files 15 MB, in memory. Student document `size` limit 3 MB is client-reported only. nginx limits unknown (not in repo).

### 4.8 Cookies, helmet
Helmet v7 defaults except `Cross-Origin-Resource-Policy: cross-origin`. No cookies set.

### 4.9 Environment variables read (names only)
| Variable | Read at | Purpose |
|---|---|---|
| `MONGO_URI` | config/db.js:53; root:scripts/dedupe-leads.js | primary DB |
| `PAGES_MONGO_URI` | config/pagesDb.js:37,47,53 | optional guides cluster |
| `JWT_SECRET` | auth.middleware:14; agent.middleware:11,64; student.middleware:10; auth.controller:7; agent.controller:6; student.controller:10 | signing/verifying all JWTs |
| `JWT_EXPIRE` | auth.controller:8; agent.controller:7 | admin/agent token lifetime (default 7d) |
| `NODE_ENV` | server.js:10; app.js:178,275,331; auth.controller:126 | gates debug routes, bootstrap admin, health output, stack traces (`'development'` exactly) |
| `PORT` | server.js:6 | listen port (default 5000) |
| `ADMIN_BOOTSTRAP_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD` | auth.controller:130,135,136 | first-admin bootstrap (non-prod only) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | config/cloudinary.js:4-6; upload.controller (signature) | image/file/video uploads |
| `GOOGLE_CLIENT_ID` | student.controller:9 | constructs `OAuth2Client` which is never used to verify tokens |
| `RECAPTCHA_SECRET_KEY`, `RECAPTCHA_MIN_SCORE` | recaptcha.middleware:18; utils/recaptcha.js:16,26 | reCAPTCHA v3 (min score default 0.5) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | utils/mailer.js:7,8,11,12,21,100 | staff lead alert emails (defaults: smtp.gmail.com, 587) |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_API_VERSION` (default v21.0), `WHATSAPP_LANG` (default en) | utils/whatsapp.js:15,18,30,34,55 | Meta WhatsApp Cloud API |
| `WHATSAPP_WELCOME_TEMPLATE` (default `lead_welcome`), `WHATSAPP_FOLLOWUP1_TEMPLATE`, `WHATSAPP_FOLLOWUP2_TEMPLATE` (empty = step skipped) | utils/whatsapp.flow.js:25,31,37; whatsapp.controller:70 | drip templates |
| `WHATSAPP_CRON_SECRET`, `CRON_SECRET` | whatsapp.controller:10 | cron endpoint secret |
CI secrets (GitHub Actions, names only): `VPS_SSH_KEY`, `VPS_HOST`, `VPS_USER`.
No variable exists for any frontend/revalidate URL (see 5.4).

---------------------------------------------------------------------

## 5. External services and background work

### 5.1 Cloudinary
`config/cloudinary.js` + `upload.controller.js`. Server-side upload for images (`resource_type image`) and arbitrary files (`raw`), signed direct-browser upload for videos/images. Default folders `collegepune/misc`, `collegepune/videos` (caller can override `folder`). Returned URL is `secure_url`. Seeds/scripts also migrate base64 images into Cloudinary (`src/seeds/migrate-images-to-cloudinary.js`, `src/scripts/migrate-blog-covers-to-cloudinary.js`), so College docs may hold either `*_url` or legacy `*_base64`.

### 5.2 Google auth
Only `POST /api/students/google` (student). Uses Google `userinfo` endpoint with an access token; `google-auth-library` is imported but only to construct an unused client. No Google auth for admin/agent. Fallback to unverified client-supplied profile (section 6).

### 5.3 Email (nodemailer)
`utils/mailer.js` `sendLeadNotification({type,lead,agentName,extraInfo})`: SMTP (`secure:false`, STARTTLS port 587 default, `tls.rejectUnauthorized:false`). Sends to a **single hard-coded recipient constant `ADMIN_EMAIL` (`mailer.js:3`, a personal Gmail address)**, from `"CollegePune Leads" <SMTP_USER>`. Silently skipped if `SMTP_USER`/`SMTP_PASS` unset; failures only logged. Triggers (only three): bulk lead assignment (`assigned`), agent follow-up (`followup_added`), agent pipeline update (`pipeline_update`). Template `status_update` is defined but unused. Branding strings: "CollegePune Lead Alert", footer "collegepune.com". No transactional email to students, no verification/reset emails.

### 5.4 WhatsApp (Meta Graph API) and cron
- `utils/whatsapp.js`: `POST https://graph.facebook.com/<ver>/<PHONE_NUMBER_ID>/messages` with Bearer token; template and free-text helpers; `toWaId` normalises Indian numbers to `91XXXXXXXXXX`.
- `utils/whatsapp.flow.js`: `onLeadCreated` (called inline from `createLead`) inserts welcome (+1 day, +3 day follow-ups when their template env vars are set) into `WhatsAppMessage` and sends the welcome immediately. `processDueMessages` (cron) sends up to 50 due pending messages; max 3 attempts. Everything is a no-op unless both `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN` are set.
- **Background jobs: none in-process.** No `setInterval`, no node-cron. The only job is `GET /api/whatsapp/cron`, which must be hit by an external scheduler (cron-job.org or similar). `root:vercel.json` declares a Vercel cron `0 0 * * *` calling `/api/cron`, but **no `/api/cron` route exists** (it would 404), so that cron is dead config; the real endpoint is `/api/whatsapp/cron`.

### 5.5 News fetching
Google News RSS in `news.controller.js` (see 2.18), cached in `NewsCache` collection (6 h TTL, per college slug). No API key.

### 5.6 reCAPTCHA v3
`middleware/recaptcha.middleware.js` + `utils/recaptcha.js`: server verify at `https://www.google.com/recaptcha/api/siteverify` using `fetch`. Applied only to `POST /api/leads`, `POST /api/counselling`, `POST /api/reviews`. Reads token from body `recaptchaToken` (or `recaptcha_token`, `captcha`). **Fail-open** by design: no secret configured -> skip; no token -> allow; Google unreachable -> allow; only a present-but-invalid/low-score (<`RECAPTCHA_MIN_SCORE`, default 0.5) token is rejected with 403. Token fields are stripped from the body on success.

### 5.7 College CRM integration (push webhook + pull API)
See 2.27/2.28. Outbound HTTP to arbitrary admin-configured URLs (no allow/deny list, no SSRF protection; redirects followed).

### 5.8 Guides: two-database merge
`services/guides.service.js`: legacy guides in primary DB, new ones in the "pages" cluster; list/detail merge by slug with the pages copy winning; create always targets pages; update/delete locate the id in either DB; response docs carry `_source`. With `PAGES_MONGO_URI` unset everything degrades to primary-only. A Postgres port needs one `guides` table with an optional `source` column or just a one-time merge (apply "pages wins" precedence on migration).

### 5.9 Frontend revalidation / cache webhooks, cache invalidation
**None found.** There is no code that calls a Next.js `revalidate` endpoint, a Vercel deploy hook, or any frontend URL; no `FRONTEND_URL`/`REVALIDATE_*`-style env var; no HTTP cache headers or in-memory response cache (only the `NewsCache` collection). The user-supplied note about "frontend revalidate webhook URLs" does not apply to this backend; if CollegeDelhi needs revalidation it is net-new work. The only outbound webhook is the college CRM lead push (5.7).

---------------------------------------------------------------------

## 6. Things a re-implementation must not miss

### 6.1 Contract facts (preserve unless you consciously change the frontends/admin panel)
1. **No uniform envelope.** Keep per-endpoint shapes from section 3 (e.g. reviews list returns both `data` and `reviews` plus `avg`; upload returns flat `url`/`public_id`; students return `student`/`compareList`/`savedCollegeSlugs`; health has no `success`; leads list uses `pagination:{...,pages}` while others use `totalPages`; online bulk is top-level `created/failed/results`).
2. **Public visibility depends on query params, not auth.** `GET /api/colleges` defaults to `published` but accepts `?status=` from anyone; blogs default `approved` but `?status=all` is public; courses/exams have NO default filter (frontend must send `status=published`); `GET /api/reviews` with no college filter returns every review; `GET /api/qna?admin=true` is an unauthenticated switch; `GET /blogs/:slug`, `/courses/:slug`, `/exams/:slug`, `/qna/:id` ignore status. Decide per endpoint whether to preserve (frontends rely on them: the admin panel almost certainly uses these public routes with `status` params) or tighten behind admin auth plus new admin endpoints.
3. **Slug rules differ per entity**: colleges `lower().replace(/[^a-zA-Z0-9]/g,'-').replace(/-+/g,'-')` (no trim); blogs same + trim `-`; courses `(fullName or name)+'-pune'` + hyphenate + trim, **`-pune` suffix hard-coded** (must become `-delhi` or be dropped); exams hyphenated lowercase trim; online `slugify` with `&`->`and`. Duplicate handling differs: colleges/blogs 400, courses/exams append `-NNNN` (last 4 of `Date.now()`), online/accommodation E11000 -> 400. Blogs keep `oldSlugs[]` and resolve old slugs on read; blog slug never changes on title edit unless `slug`/`regenerateSlug` is sent. College slug DOES change on rename with no redirect memory.
4. **Lists**: default limits are 25 (colleges, reviews, courses, blogs, qna, alumni), 50 (exams), 20 (leads, accommodations), 24 (online universities, max 100), 30 (whatsapp logs, notifications); only partner/online/college-lead-api cap `limit`. `fields=list` on `/api/colleges` and `/api/blogs` is a performance contract (strip heavy fields); colleges list omits `image_base64` always.
5. **Lead pipeline semantics**: one lead per phone; second submission returns 200 + `duplicate:true` and merges (interests array, re-open closed leads except spam); IST day bucketing for `startDate/endDate` and "today"; `bookingRef` format `CP<6 digits><3 digits>`; lead creation synchronously triggers WhatsApp welcome and college webhook before the HTTP response; source auto-detection from Referer substrings.
6. **Approval workflows**: colleges (draft -> pending_approval -> published/rejected, archived soft delete), blogs/exams/reviews/qna/alumni (`pending/approved/rejected`), agent edits to a published college/exam are blocked ("Contact admin"), agent exam edits always resubmit, agent college edits fall back to draft. Approving a college/exam increments the creating agent's stats; approving a blog does not. Review approval (only) recomputes college `rating` and `review_count`.
7. **Agent RBAC**: permission strings and role presets in `models/Agent.js:5-136`; enforced only on `/api/agent/colleges*`, `/api/agent/exams*`, `/api/blogs/agent/create` and `/agent/:id`. Agent lead routes (`/api/leads/my/leads`, `:id/followup`, `:id/pipeline`) and `/api/blogs/agent/my-blogs`, `/api/colleges/my/colleges` have no permission check. Lead-capable roles list is duplicated in `assignLeads` and `getLeadManagers`.
8. **Auth tokens**: three audiences on one secret; admin `{id}`, agent `{id,type}`, student `{id,role}`; lifetimes 7d / 7d / 30d; Bearer header only; no refresh/revocation/reset flows; login rate limit 20 per 15 min per IP.
9. **Partner API**: API key via `X-API-Key` or Bearer (never query), per-key 120/min, per-college lead scoping by slug OR anchored name regex, optional IP allowlist, snake_case `publicLead`, `PATCH .../status` writes `pipelineStatus` only; secrets returned only at create/regenerate/reveal; HMAC signature header scheme for outbound webhooks (`sha256=` + hex over raw body).
10. **Uploads**: field names `image`/`file`; JSON base64 fallback with `data:` URI regex; caller-chosen `folder`; signature flow signs only `{folder,timestamp}`; multer errors surface as 500.
11. **Health check is DB-coupled** and used by the deploy pipeline; keep `/api/health` returning 200 with those keys.
12. **IDs and timestamps**: clients receive `_id` strings and `createdAt/updatedAt` ISO strings plus `__v`; sub-documents (`applications`, `calendarEvents`, `documents`, `predictions`, `followUps`, `notes`, `interests`, `faqs`, `reviews` inside College, etc.) have their own `_id`s used in URLs (`/me/applications/:appId`, `/me/calendar/:eventId`, `/me/documents/:docId`, `/me/predictions/:predId`). Postgres design must preserve a stable string id for the top-level and these child rows (or provide mapping). College is a very wide document (~100 fields, many nested arrays); consider JSONB columns for the nested sections but keep API field names.
13. **Indexes are not created by the app** (`autoIndex:false`); required uniques/indices to recreate: `colleges.slug`, `blogs.slug`, `leads.phone` (unique), `leads.bookingRef` (unique), `students.email`, `students.username` (unique sparse), `students.googleId` (sparse), `agents.email`, `admins.email`, `college_lead_apis.college/collegeSlug/apiKey` (unique), `news_cache.key`, plus the college compound indexes (`status+createdAt`, `status+isFeatured+createdAt`, `status+stream+createdAt`, `status+city+createdAt`, `createdBy+status`) and review indexes.
14. **Cron**: the WhatsApp worker needs an external scheduler hitting `/api/whatsapp/cron` with the secret; there is no internal job runner.
15. **CORS and branding hard-codes to replace** for CollegeDelhi: CORS origin list, `-pune` course slug suffix, default city `'Pune'` in news query, `collegepune/*` Cloudinary folders, booking prefix `CP`, key prefixes `cp_live_`/`cps_`, `X-CollegePune-*` webhook headers and UA strings, email recipient constant, email/WhatsApp copy, admin login messages, `/colleges-in-pune/` Referer pattern in lead source detection, fake testimonial seed.

### 6.2 Defects and risks found (do NOT port blindly; decide intentionally)
1. **Google login account takeover** (`student.controller.js:51-59`): when the Google `userinfo` call fails, the server accepts `userInfo.{email,sub}` from the request body and issues a JWT, linking to an existing account by email. Re-implement with proper ID-token verification (audience = client id).
2. **Mass assignment** across create/update handlers (`...req.body` into College/Blog/Course/Exam/Hero/Testimonial/Accommodation/etc.). Particularly: `PUT /api/blogs/agent/:id` lets an agent edit ANY blog and set `approvalStatus`/ownership (self-approve); `POST /api/agent/colleges/bulk-upload` does not strip `isFeatured/isRecommended/approvedBy/approvedAt` while single create does.
3. **Unauthenticated data exposure** via query flags (item 2 above), including unapproved reviews, drafts, pending Q&A (`admin=true`).
4. **`GET /api/whatsapp/cron` is open if no secret env var is set**; `POST /api/auth/create-default-admin` and `/api/debug/*` depend on `NODE_ENV` being exactly `production` / not set (if the VPS runs without `NODE_ENV=production`, the debug routes - including `seed-all` with a hard-coded admin credential literal in `debug.routes.js:79` - are live and unauthenticated).
5. **Fabricated testimonials**: `POST /api/testimonials/seed` inserts 6 invented quotes with real-looking names (and `app.js:54-63` documents that an earlier auto-seed was removed for exactly this reason). Do not port.
6. Plaintext secrets at rest: partner `apiKey`, `apiSecret`, outbound `webhook.authToken`/`basicPassword`. Consider hashing keys or encrypting.
7. SSRF: admin-configured webhook URL fetched server-side with redirects followed and no private-IP blocking.
8. Regex injection / ReDoS: user input placed in `$regex` unescaped in colleges, courses, exams, blogs, qna, reviews, leads, students, accommodations, online search (only the partner/college-lead-api paths escape). In Postgres use parameterised `ILIKE`/trigram.
9. Review/accommodation-review spam surface: accommodation reviews are unmoderated, unlimited, and mutate rating directly; alumni POST unthrottled; reCAPTCHA is fail-open.
10. Review stats go stale on un-approve/delete (rating/review_count recomputed only on approve).
11. `updateCollege`/`updateBlog` etc. return Mongoose messages (e.g. CastError) to clients and use 400 for server faults; error codes are inconsistent.
12. Dead/legacy code: owner/agent branches in `college.controller` `getColleges/getCollegeBySlug/getCollegeById/updateCollege/createCollege` (routes never populate `req.agent` for those paths; `college.createdBy === userInfo.id` compares ObjectId to string), `status_update` email template, `onLeadCreated` skips, Vercel cron `/api/cron`, `Agent.stats.blogsUpdated` and `coursesCreated` never incremented by handlers, `/api/agents/me/stats` is client-trusted.
13. Email notification recipient is a hard-coded personal address; TLS verification disabled.
14. `dailyTrend` in lead stats groups by UTC date while "today" uses IST (inconsistent bucketing).
15. Admin `createdBy` on colleges stores the admin's id in a field typed as ObjectId ref `Agent`; `.populate('createdBy')` on pending approvals therefore returns null for admin-created colleges.

### 6.3 Unclear / not determinable from the repo
- Whether production has `NODE_ENV=production` set, and whether the unique indexes (notably `Lead.phone`) exist in the live DB (`autoIndex:false`; index built by a manual script).
- nginx configuration (body-size, timeouts, header forwarding) is not in the repo.
- Which origin/URL set the live admin panel and frontend actually use; the CORS list suggests `collegepune.com`/`collegepune.tech`/`api.collegepune.tech`.
- Who calls `GET /api/whatsapp/cron` in production (no scheduler configured in repo).
- Whether the college `courses` arrays or `image_base64`/`*_url` fields are populated post-Cloudinary migration (data question, not API).

---------------------------------------------------------------------

## Appendix A. Route-order hazards (exact order matters)
- college.routes: `/stats`, `/featured/all`, `/pending/approvals`, `/id/:id`, `/my/colleges` before `/:slug` (single segment); `PUT /:id`, `PATCH /:id/...`, `DELETE /:id/permanent` do not collide.
- course.routes: `/stats/overview`, `/slug/:slug`, `/id/:id`, `/college/:collegeSlug` before final `/:slug`.
- exam.routes: `/slug/:slug`, `/pending/approvals`, `/id/:id` before `/:slug`.
- blog.routes: `/pending/approvals`, `/id/:id`, `/agent/*` before `/:slug`; `PUT /agent/:id` before `PUT /:id`.
- qna.routes: `GET /stats` before `GET /:id`; `POST /bulk` is declared after `POST /` but does not collide (different path).
- lead.routes: `/stats/dashboard`, `/sources`, `/managers`, `/bulk/*` before `/:id`; `/my/leads` (two segments) is safe.
- hero/experience-videos: `PUT /reorder` before `PUT /:id`.
- online.routes: `.../admin/all`, `.../admin/:id`, `.../bulk`, `/universities/filters` before `/:slug`; `/content/:resource/admin/all` before `/content/:resource/:id`.
- guide.routes: `/admin/all`, `/bulk-upload` before `/:slug`.
- collegeLeadApi.routes: `/overview`, `/available-colleges`, `/deliveries/:deliveryId/retry` before `/:id`.
- student.routes: `/all`, `/applications/overview`, `/profile/:username` are distinct from `/me/*`.
