# 02b - Operational / user-data models: Mongoose to PostgreSQL (Supabase)

Scope: 11 Mongoose models in `college-pune-backend-main/src/models`: `Lead`, `CollegeLeadApi`, `CollegeLeadDelivery`, `Student`, `Admin`, `Agent`, `Review`, `QnA`, `Activity`, `Notification`, `WhatsAppMessage`.
Context read: the matching controllers, `services/collegeLeadApi.service.js`, all 5 middleware files, `utils/{mailer,whatsapp,whatsapp.flow,recaptcha}.js`, `app.js`, and the routes for lead, counselling, student, auth, agent*, review, qna, collegeLeadApi, collegePartner, whatsapp, notification and activity.
Not read: `.env` files, the `College` model (referenced only), and the live database. Everything below comes from code, so anything marked VERIFY has to be checked against real data before a constraint is added.

Conventions: `ObjectId` becomes `uuid` (keep the old 24-char hex in `legacy_mongo_id text unique` on every migrated table so deliveries, notes and partner references can be re-linked). All `Date` fields become `timestamptz`.

---

## 0. Executive summary

| # | Finding | Severity |
|---|---|---|
| 1 | **Student Google login can be bypassed.** `googleLogin` falls back to a client-supplied `userInfo` object when Google rejects the token. Anyone who knows a student's email can get a 30-day JWT for that account. | Critical |
| 2 | **Lead capture is public and "one phone = one lead".** A repeat submission is merged, and the 200 response returns the *existing* lead's `name`, `bookingRef` and `status`. This is a PII oracle. A merge also appends to the lead, re-opens it, and can push it to another college's CRM. | High |
| 3 | **Partner and webhook credentials are stored in plaintext.** `apiKey`, `apiSecret`, `webhook.authToken` and `webhook.basicPassword` are all plaintext, and `/reveal` returns the secret again. Delivery rows copy lead name, phone and full payload with no TTL. | High |
| 4 | **Q&A and Review public endpoints leak and accept too much.** `QnA.create(req.body)` is mass-assignable, so a public caller can self-approve and write answers. `?admin=true` bypasses the approved-only filter. `askedByEmail` and `userEmail` are returned publicly. | High |
| 5 | **Auth is one shared JWT secret, bearer-only, localStorage, no refresh or revocation.** There is no password reset, and the admin token has no role claim. Student `phone` is unverified yet used to look up *other people's* leads (`/me/counselling`). | High |

Also: the unique `phone` index may not exist in production (the referenced `scripts/dedupe-leads.js` is not in the repo), the model email regex rejects 4+ character TLDs such as `.tech`, `bulkUpdateStatus` bypasses enum validation, and Student embeds up to 15 base64 documents inside one Mongo document.

---

## 1. Lead lifecycle, end to end

### 1.1 Capture (public)

- `POST /api/leads` and legacy `POST /api/counselling` both run `verifyRecaptchaMiddleware`, then express-validator rules, then `createLead`.
  - Rate limit: `publicWriteLimiter`, 30 non-GET requests per 10 minutes per IP, applied to `/api/leads`, `/api/counselling`, `/api/reviews` and `/api/qna`.
  - reCAPTCHA v3 is **fail-open**. It is skipped if `RECAPTCHA_SECRET_KEY` is unset and allowed if no token is sent. It blocks only when a token is present and the score is low (default 0.5).
- Validation (route level): `name` min 2, `phone` matches `^[6-9]\d{9}$` after trim, `email` optional and `isEmail`. Nothing else is validated: `stream`, `course`, `collegeSlug`, `collegeInterest` and `message` are free text with no length limit.
- Source detection (`detectSource`):
  1. `body.source` if it is one of the 29 `LEAD_SOURCES` values;
  2. else a `WhatsApp` user-agent gives `whatsapp_widget`;
  3. else the Referer path is matched (`/counselling`, `/colleges/`, `/compare`, `/predictor`, `/cutoffs`, `/blog/`, `/exams/`, `/city/`, `/colleges-in-pune/`, `/recommended`);
  4. else `counselling_page`.
  - The client controls `source`. It is also an input to the partner `sourceFilter`.
- Captured server-side: `sourceUrl` (the Referer), `sourcePage` (the Referer with host stripped), `ipAddress` (`req.ip`, trust proxy = 1), `userAgent`, `referrer`, `landedAt`, `submittedAt`, `utm_*` from the body.

### 1.2 Dedupe (the "one phone = one lead" rule)

```
createLead
  existing = Lead.findOne({phone}).sort(createdAt desc)
  if existing -> mergeIntoExistingLead -> 200 { duplicate:true, bookingRef, data:{id,name,status,source} }
  else Lead.create(...)  (E11000 race -> findOne({phone}) -> merge; if no winner, rethrow -> 500)
```

`mergeIntoExistingLead` rules:

- Blank-fill only: `name`, `email` and `stream` are set only if currently empty.
- If the submission carries `collegeInterest`, `collegeSlug` or `course`:
  - it pushes an `interests[]` entry;
  - it overwrites the headline `collegeInterest`, `collegeSlug`, `course` and `message` with the new values (**the previous `message` is lost**);
  - it pushes a system note `"New college interest: ..."` or `"Repeat enquiry for ..."`.
- It always does `submissionCount++` and sets `lastSubmittedAt`.
- Status `completed` or `cancelled` is reset to `status='pending'` and `pipelineStatus='new'`. `spam` stays spam. `confirmed` and `rescheduled` are untouched.
- If `!alreadySeen && (collegeInterest || collegeSlug)`, it calls `deliverLeadToCollege`. WhatsApp is not re-fired.
- `source`, `utm_*`, `ipAddress` and `userAgent` keep their first-touch values.

Traps:

- The unique index `{phone:1}` exists in the schema. The comment says it needs `node scripts/dedupe-leads.js` first, **but that script is not in the repo**. VERIFY: `db.leads.aggregate([{ $group:{_id:"$phone",n:{$sum:1}}},{ $match:{n:{$gt:1}}}])` and `db.leads.getIndexes()`.
- Race: the `findOne` then `create` window is only closed by E11000. A `bookingRef` E11000 (see 1.4) is misread as a phone duplicate and ends in a 500.
- A spam-status lead still receives merges and can still be delivered to a new college (no status check before `deliverLeadToCollege`).
- Anyone who knows or guesses a phone number can learn `name`, `bookingRef` and `status` through the merge response, and can append interests to that person's lead.

### 1.3 Status / stage values

Two separate state machines live on one row. They are loosely coupled in code.

| Field | Values | Default | Written by |
|---|---|---|---|
| `status` | `pending`, `confirmed`, `completed`, `cancelled`, `rescheduled`, `spam` | `pending` | admin `PUT /:id/status`, admin bulk status, merge (reopen), agent pipeline (`converted` -> `confirmed`, `lost` -> `cancelled`) |
| `pipelineStatus` | `new`, `contacted`, `interested`, `followup_scheduled`, `converted`, `lost` | `new` | agent `PUT /:id/pipeline`, agent follow-up (sets `followup_scheduled` when a date is given), admin assign (resets to `new`), partner write-back, merge reopen (resets to `new`) |
| `priority` | `low`, `medium`, `high`, `urgent` | `medium` | admin status update only |
| `sessionStatus` | `not_started`, `completed`, `no_show`, `rescheduled` | `not_started` | **no code writes it** (legacy counselling-booking field) |
| `preferred_time` | `morning`, `afternoon`, `evening`, `''` | `''` | public form |

- The partner write-back changes only `pipelineStatus`. It does not sync `status`.
- `bulkUpdateStatus` uses `updateMany`, which runs **no** enum validators, so any string can be written to `status`. VERIFY: `db.leads.distinct("status")`.
- `confirmationDate` is set on admin `confirmed`. `confirmBooking()` and `getSourceStats()` are model methods that the controllers do not use (controllers re-implement them).
- The "today" window is IST-anchored (`istDayStart`/`istDayEnd`). The week and month windows use server-local time.

### 1.4 Booking reference

Pre-save hook: `bookingRef = "CP" + last 6 digits of Date.now() + 3 random digits`. Unique index. The ms digits cycle every ~16.7 minutes, so the effective space is about 10^9 slots with a birthday-collision risk that grows roughly as N^2 / 2e9. A collision fails the create (see 1.2). In Postgres use a sequence-backed generator. The `CP` prefix is a Pune brand string; decide the Delhi prefix before migration and keep legacy refs unchanged.

### 1.5 Assignment

- `POST /api/leads/bulk/assign` (admin) takes `leadIds[]` and `agentId`.
  - It requires the agent to be role `lead_manager`, `sales_person`, `full_access` or `super_admin`, or role `custom` with any `lead:*` permission.
  - It does `updateMany`: `assignedTo`, `assignedAt = now`, `pipelineStatus = 'new'`, plus a system note.
  - It sends one admin email, for a sample lead only.
  - There is no unassign, no reassignment history, and no check that leads are not already assigned.
- `PUT /:id/status` can also set `assignedTo` with no validation and no `assignedAt`.
- Agent routes (`/my/leads`, `/:id/followup`, `/:id/pipeline`) use only `protectAgent` plus an `assignedTo === req.agent._id` filter. **No `lead:*` permission check** is applied.
- The agent lead list searches `name`, `phone` and `bookingRef` with a raw regex.

### 1.6 Follow-ups and notes

- `followUps[]`: `{note (required), nextFollowUpDate, addedBy -> Agent, addedByName, createdAt}`. Added by an agent, which also sets `followUpDate` and `pipelineStatus='followup_scheduled'`.
- `notes[]`: `{note, addedBy: String, date}`. `addedBy` is a free-text name: an admin name, an agent name, `'system'`, or `"<College> (API)"`. Not an FK.

### 1.7 Delivery to partner colleges (`CollegeLeadApi` / `CollegeLeadDelivery`)

Lead is always saved first. Delivery is a best-effort side effect, awaited inside the request (serverless-safe).

1. `resolveConfigForLead`: `CollegeLeadApi.findOne({collegeSlug: lowercased lead.collegeSlug})`, falling back to an anchored case-insensitive regex on `collegeName` against `lead.collegeInterest`.
2. Outcomes with **no delivery row** (only `stats.totalLeads++` and `lastLeadAt`): `no_config` (not even counted), `integration_inactive`, `source_filtered` (`sourceFilter` non-empty and `lead.source` not in it), `webhook_disabled`. The `skipped` delivery status exists in the enum but nothing ever writes it.
3. Else build the canonical payload (`buildBasePayload`: 21 keys, including `name`, `phone`, `email`, `message`), rename keys with `webhook.fieldMap`, and `JSON.stringify` once.
4. Headers: `X-CollegePune-Key` (apiKey), `X-CollegePune-College`, `X-CollegePune-Timestamp`, and `X-CollegePune-Signature = sha256=HMAC(apiSecret, rawBody)`. Then auth per `authType` (`none`, `bearer`, `api_key_header` with `authHeaderName`, `basic`), then custom `headers[]`.
5. Send with `fetch`, `redirect:'follow'`, abort after `timeoutMs` (default 8000; allowed 1000 to 30000).
6. **Retry**: only inside the same HTTP request. `maxAttempts = maxRetries + 1` (default 3 retries, max 5). Retry only on status 0, 429 or >= 500. Linear sleep `500ms * attempt`. 4xx is never retried. There is **no background retry queue**.
7. Write one `CollegeLeadDelivery` row (success or failed) containing `leadName`, `leadPhone`, the full `requestBody`, and `responseBody` truncated to 2000 characters. Then `$inc` the config counters: `stats.totalLeads`, and `delivered` or `failed`, plus `last*` fields.
8. **Admin retry** (`POST /deliveries/:id/retry`): re-reads the lead (so the payload is current), re-sends, **creates a new delivery row** (the old row is not updated), sets `retriedByAdmin = admin name`, and increments `delivered` or `failed` again. `totalLeads` is not incremented.
9. **Test ping** (`POST /:id/test`): fake lead (`CP-TEST-0001`, phone `9999999999`, `test@collegepune.com`, `is_test:true`). It writes a delivery row with `isTest=true` and `lead = integration._id`, which is an id of the *wrong collection*. Counters are untouched, but the overview's 24h counts do not filter `isTest`.
10. **Pull API** (`/api/college-api/*`): `X-API-Key` header or Bearer, never the query string. Optional `ipAllowlist` (exact string match against `req.ip`). Rate limit 120 per minute keyed on the key. Endpoints:
    - `GET /me`
    - `GET /leads` (filters `from`, `to`, `since`, `status`, `source`; limit up to 200)
    - `GET /leads/:id`
    - `PATCH /leads/:id/status` (accepts only the 6 `pipeline_status` values and appends a note)
    - `GET /deliveries`

    Scope is `collegeSlug == config.collegeSlug OR collegeInterest ~ ^collegeName$`.

Lifecycle traps:

- **Attribution loses history.** Scope uses only the *headline* `collegeSlug`/`collegeInterest`, never `interests[]`. After a lead enquires about college B, college A's pull API stops returning it, even though A received a webhook push. In Postgres derive scope from `lead_interests`.
- `stats.*` are denormalised counters updated non-atomically with the delivery insert, and they drift. Compute them from delivery rows.
- Deleting a lead (`deleteOne`) leaves its `CollegeLeadDelivery` rows (with name and phone) and `WhatsAppMessage` rows. The `lead` ref has no cascade.
- `deleteIntegration` hard-deletes all its deliveries.
- `webhook.url` is admin-supplied and fetched with redirects followed (SSRF surface for an admin or compromised admin). Validate scheme, block private ranges, and consider `redirect:'manual'`.
- The college CRM receives a payload that includes `phone`, `email` and `message`. There is no per-lead consent flag for sharing with a partner.
- `X-CollegePune-Timestamp` is sent but not part of the signed string, so the signature gives no replay protection. Sign `timestamp + "." + body`.

### 1.8 WhatsApp drip (`WhatsAppMessage`)

- `onLeadCreated` runs for new leads only, not merges. It requires `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`.
- `buildSequence`: `welcome` (delay 0), `followup_1` (+1 day), `followup_2` (+3 days). A step is dropped when its template env var is empty. `bodyParams` = `[firstName, interest]` for welcome, `[firstName]` for the follow-ups.
- `insertMany` the rows (`status:'pending'`), then send the welcome immediately via `sendOne`.
- Cron worker `GET /api/whatsapp/cron`: secret from `?secret=` (a **query string**, so it lands in logs) or a Bearer header. **If `WHATSAPP_CRON_SECRET`/`CRON_SECRET` is unset the endpoint is open to anyone.** It does `find(pending, scheduledFor <= now).limit(50)` then `sendOne` each. There is no atomic claim, so two overlapping cron runs can double-send.
- `sendOne`: `attempts++`. On success `status='sent'`, `sentAt`, `providerMessageId`. On failure `status = attempts >= 3 ? 'failed' : 'pending'` (retried on the next cron, with no backoff).
- `skipped` and `cancelled` are in the enum but never written. Pending drip messages are not cancelled when the lead is marked spam, converted, or deleted.
- No opt-in record, no STOP/unsubscribe handling.

---

## 2. Model reference

### 2.1 Lead (collection `leads`)

Timestamps: `createdAt`, `updatedAt` (Mongoose) plus `submittedAt` (default now).

| Field | Type | Req | Default | Constraint / notes |
|---|---|---|---|---|
| name | String | yes | | trim, minlength 2 |
| phone | String | yes | | trim, match `^[6-9]\d{9}$`, **unique index** |
| email | String | no | | trim, lowercase, regex `^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$` (empty string allowed; **rejects 4+ char TLDs**) |
| stream | String | | `''` | |
| course | String | | `''` | mirrors latest interest |
| preferred_date | String | | `''` | free text, not a date |
| preferred_time | String enum | | `''` | `morning`, `afternoon`, `evening`, `''` |
| source | String enum | **yes** | `counselling_page` | 29 values (below) |
| sourceUrl, sourcePage | String | | `''` | |
| utm_source, utm_medium, utm_campaign, utm_term, utm_content | String | | `''` | |
| collegeInterest | String | | `''` | display name, mirrors latest |
| collegeSlug | String | | `''` | not an FK, mirrors latest |
| message | String | | `''` | latest only |
| interests[] | subdoc (has own `_id`) | | | `{collegeInterest, collegeSlug, course, stream, source (plain String), sourcePage, at (default now)}` |
| submissionCount | Number | | 1 | |
| lastSubmittedAt | Date | | | |
| bookingRef | String | | | unique, set in pre-save |
| status | String enum | | `pending` | see 1.3 |
| priority | String enum | | `medium` | |
| assignedTo | ObjectId -> Agent | | null | |
| assignedAt, followUpDate, confirmationDate | Date | | | |
| sessionStatus | String enum | | `not_started` | unused |
| pipelineStatus | String enum | | `new` | |
| followUps[] | subdoc | | | `{note req, nextFollowUpDate, addedBy->Agent, addedByName, createdAt}` |
| notes[] | subdoc | | | `{note, addedBy String, date}` |
| ipAddress, userAgent, referrer | String | | | |
| landedAt | Date | | | |

`LEAD_SOURCES` (29): `counselling_page`, `whatsapp_widget`, `floating_button`, `college_page`, `college_card`, `popup_form`, `exit_popup`, `footer_form`, `homepage_banner`, `search_results`, `compare_page`, `admission_predictor`, `cutoff_page`, `blog_page`, `exam_page`, `city_page`, `stream_page`, `recommended_colleges`, `ai_chatbot`, `email_marketing`, `social_media`, `referral`, `external_link`, `api_integration`, `manual`, `online_hub`, `online_university_page`, `online_course_page`, `online_brochure`.

Hooks and methods: `pre('save')` generates `bookingRef`. Methods `confirmBooking`, `addNote`. Static `getSourceStats`.

Indexes: `{status:1,createdAt:-1}`, `{source:1}`, `{phone:1}` unique, `{createdAt:-1}`, `{assignedTo:1,status:1}`, `bookingRef` unique.

Query patterns:

- Admin list: filter on `status`, `source`, `priority`, `assignedTo`, `createdAt` range (IST bounds); `$or` regex over `name`, `phone`, `email`, `bookingRef`; skip/limit pagination; `sortBy` is **any field** from the query string.
- Counts: per status, today, week, month. Aggregations: group by `source`, `status`, `priority`, `stream` (top 10), daily trend (30 days).
- Agent list: `{assignedTo: agentId, pipelineStatus?}` plus search, plus a pipeline-status group-by.
- Student `/me/counselling`: `$or [{phone}, {email}]`, `limit 30`.
- Partner: slug/name scope plus `createdAt` cursor.

### 2.2 CollegeLeadApi (collection `collegeleadapis`)

One integration per college. Timestamps on.

| Field | Type | Notes |
|---|---|---|
| college | ObjectId -> College | required, **unique** |
| collegeSlug | String | required, lowercase, trim, unique (also `index:true`, a duplicate declaration) |
| collegeName | String | required, trim (denormalised) |
| apiKey | String | required, unique. Format `cp_live_` + 32 hex. **Plaintext** |
| apiSecret | String | required. Format `cps_` + 48 hex. **Plaintext**. HMAC key, so it must be recoverable |
| keyGeneratedAt | Date | default now |
| isActive | Boolean | default true |
| webhook.enabled | Boolean | default false |
| webhook.url | String | default `''`, trim |
| webhook.method | enum `POST`, `PUT` | default `POST` |
| webhook.authType | enum `none`, `bearer`, `api_key_header`, `basic` | default `none` |
| webhook.authToken, basicUsername, basicPassword | String | **plaintext**. `authToken` and `basicPassword` are stripped from API reads and exposed as `hasAuthToken`/`hasBasicPassword` |
| webhook.authHeaderName | String | default `X-API-Key` |
| webhook.headers[] | `{key,value}` no `_id` | static extra headers |
| webhook.fieldMap | `Map<String,String>` | default undefined. Key rename |
| webhook.timeoutMs | Number | default 8000, 1000 to 30000 |
| webhook.maxRetries | Number | default 3, 0 to 5 |
| sourceFilter | [String] | empty = all |
| contact.personName, email (lowercase), phone | String | partner contact PII |
| ipAllowlist | [String] | empty = any |
| notes | String | |
| stats.totalLeads, delivered, failed, apiCalls | Number | 0 |
| stats.lastLeadAt, lastDeliveryAt, lastApiCallAt | Date | |
| stats.lastStatusCode | Number | |
| stats.lastError | String | |

Statics and methods: `generateApiKey`, `generateApiSecret`, `toSafeJSON({includeSecret})`.

Queries: `findOne({apiKey})` on every partner call (plus a fire-and-forget counter `$inc`, which means every partner API call is a write); `findOne({collegeSlug})` on every lead; list with regex over `collegeName`, `collegeSlug` and **`apiKey`** (the full key is searchable); `distinct('college')`.

Admin routes (`/api/college-lead-api`, all behind admin `protect`): list, overview, available-colleges, create, get, update, toggle, regenerate (immediately invalidates the old key), reveal (returns the secret), test, deliveries, retry, delete.

### 2.3 CollegeLeadDelivery (collection `collegeleaddeliveries`)

Timestamps on. Append-only audit log.

| Field | Type | Notes |
|---|---|---|
| collegeLeadApi | ObjectId -> CollegeLeadApi | required, indexed |
| collegeSlug | String | required, indexed |
| collegeName | String | |
| lead | ObjectId -> Lead | required, indexed. For test rows it holds the integration id (wrong collection) |
| bookingRef, leadName, leadPhone | String | **PII copy** |
| status | enum `success`, `failed`, `skipped` | required (`skipped` never written) |
| attempts | Number | default 1 |
| statusCode, durationMs | Number | |
| url | String | webhook URL at send time |
| requestBody | Mixed | full payload including PII |
| responseBody | String | truncated to 2000 chars |
| error | String | |
| retriedByAdmin | String | admin name |
| isTest | Boolean | default false |

Indexes: `{collegeLeadApi:1,createdAt:-1}`, `{status:1,createdAt:-1}`, plus the three single-field ones. No TTL, no cap.

### 2.4 Student (collection `students`)

Timestamps on. Embedded sub-schemas (all get their own `_id`).

| Field | Type | Notes |
|---|---|---|
| name | String | required, trim, min 2 |
| email | String | required, **unique**, lowercase, trim, same 2-3 char TLD regex |
| password | String | `select:false`, minlength 6, bcryptjs cost 10 via pre-save. Not required (Google accounts have none) |
| phone, city, stream | String | trim. **phone unverified, no format check, not unique** |
| class_level | enum | `11th`, `12th`, `Graduate`, `Post Graduate`, `Other` |
| googleId | String | unique sparse |
| googleAvatar, avatar | String | avatar may be a base64 data URL |
| authProvider | enum `local`, `google` | default `local` |
| username | String | unique sparse, lowercase, `^[a-z0-9_]{3,30}$` |
| bio | String | max 300 |
| course, college | String | |
| graduationYear | Number | |
| skills[], achievements[] | [String] | skills "max 10" is a comment, not enforced |
| dob | Date | |
| profileViews | Number | default 0 |
| savedColleges | [ObjectId -> College] | **never used by the controllers** |
| savedCollegeSlugs, viewedColleges (cap 50 in code), compareList (cap 3), savedPGs | [String] | slugs, no FK |
| applications[] | `{collegeSlug req, collegeName, status enum(interested, applied, admitted, enrolled, rejected) def interested, deadline, notes max 500, timestamps}` | one per slug, enforced in code only |
| readNotifications[] | [ObjectId -> Notification] | unbounded |
| checklist[] | `{text req, done, deadline}` | code caps 50 items, 200 chars |
| predictions[] | `{exam, score, category, resultsCount, top[{slug,name,probability}], timestamps}` | code caps 20, top 10 |
| savedScholarships[] | `{name, collegeSlug, collegeName, amount, provider, eligibility, timestamps}` | |
| calendarEvents[] | `{title req, date req, type def 'custom' (custom/exam/deadline), notes}` | |
| documents[] | `{name req, type, dataUrl req (base64), size, timestamps}` | code caps 15 documents and 3MB declared size (client-reported) |
| lastLogin | Date | |
| isActive | Boolean | default true |
| isVerified | Boolean | default false. Set true only for Google signup. **No email-verification flow exists** |
| utm_source, utm_medium, utm_campaign, referrer | String | |

Hooks and methods: `pre('save')` hashes if `password` modified and non-empty. `comparePassword`, `updateLastLogin`.

Indexes: email unique, googleId unique sparse, username unique sparse.

Query patterns: everything is `findById(req.student._id)` then mutate the embedded array and `save()` (read-modify-write, with lost-update risk on concurrent tabs). Admin list: regex over `name`, `email`, `phone` plus `stream` and `authProvider` filters. Aggregations: `$unwind applications` grouped by college and by status.

### 2.5 Admin (collection `admins`)

Timestamps on.

| Field | Type | Notes |
|---|---|---|
| name | String | required, min 2 |
| email | String | required, unique, lowercase, same regex |
| password | String | required, minlength 6, `select:false`, bcryptjs cost 10 |
| role | String | default `admin`, enum `['admin']` |
| isActive | Boolean | default true |
| lastLogin | Date | |

No admin CRUD route exists. Admins are created by the bootstrap endpoint or by direct DB insert. The bootstrap endpoint is now disabled in production, needs `ADMIN_BOOTSTRAP_SECRET` and seeds from env. Its comment documents that an earlier version shipped a hardcoded `Admin@123456`, so VERIFY that no live admin still has that password.

### 2.6 Agent (collection `agents`)

Timestamps on, plus an explicit `createdAt` field (duplicate).

| Field | Type | Notes |
|---|---|---|
| name | String | required, trim |
| email | String | required, unique, lowercase, trim (no format regex) |
| password | String | required, `select:false`, **no minlength in schema**, bcryptjs |
| role | enum | `super_admin`, `college_manager`, `blog_manager`, `content_manager`, `full_access`, `lead_manager`, `sales_person`, `custom`. Default `college_manager` |
| customPermissions[] | [String enum of 32 permission strings] | used when `role==='custom'` |
| customRoleName | String | label only |
| isActive | Boolean | default true |
| createdBy | ObjectId -> Admin | required |
| lastLogin | Date | |
| stats | `{collegesCreated, collegesUpdated, collegesApproved, blogsCreated, blogsUpdated, coursesCreated, examsCreated, examsApproved}` | all Number default 0 |

Permission strings (32): `{college,blog,course,exam}:{create,read,update,delete,publish,approve}` = 24, `lead:{read,update,assign,followup}`, `agent:{read,create,update,delete}`.

Role to permission map **lives in code** (`ROLES`), not the database:

| Role | Permissions |
|---|---|
| super_admin | all 32 |
| college_manager | college c/r/u/d, lead r/u |
| blog_manager | blog c/r/u/d, lead:read |
| content_manager | college c/r/u, blog c/r/u, course c/r/u, lead:read |
| lead_manager | lead r/u/assign/followup |
| sales_person | lead r/u/followup, college:read, course:read |
| full_access | college, blog, course, exam c/r/u/d, lead r/u |
| custom | `customPermissions` |

`checkPermission` is applied only in `agent.college`, `agent.exam`, `blog` and `college` routes. The `agent:*` permissions and `*:publish`/`*:approve` are defined but no route in the files I read checks them. Agent management routes are admin-only.

`stats` are incremented through `POST /api/agents/me/stats`, where the **agent self-reports** the action. They are not trustworthy, and `collegesApproved`, `blogsUpdated` and `examsApproved` are never incremented in the files read.

### 2.7 Review (collection `reviews`)

Timestamps on.

| Field | Type | Notes |
|---|---|---|
| collegeId | ObjectId -> College | required |
| collegeSlug | String | indexed |
| collegeName | String | denormalised |
| studentId | ObjectId -> Student | indexed. Set only on the student route |
| userName | String | required |
| userEmail | String | default `''`. PII |
| rating | Number | required, 1 to 5 |
| title | String | |
| comment | String | required (controller requires >= 10 chars) |
| pros[], cons[] | [String] | |
| course, year | String | |
| approvalStatus | enum `pending`, `approved`, `rejected` | default `pending` |

Indexes: `{collegeId:1,approvalStatus:1}`, `{approvalStatus:1,createdAt:-1}`, `collegeSlug`, `studentId`. **No unique on (studentId, collegeId)**: "one review per student per college" is checked in code only (race).

Behaviour:

- Public `POST /api/reviews` (reCAPTCHA, rate limited) and student `POST /me/reviews`.
- Public `GET /api/reviews`: with `college_slug` or `collegeId` and no `status`, it returns approved only. With a `status` query param, anyone can list `pending` or `rejected` reviews. With no college filter and no status, it returns **all reviews including pending**. The full documents (with `userEmail`) are returned.
- The average rating is computed in JS over all approved reviews. `College.rating` and `review_count` are updated **only on approve**, so rejecting or deleting a previously approved review leaves them stale.

### 2.8 QnA (collection `qnas`)

Timestamps on.

| Field | Type | Notes |
|---|---|---|
| question | String | required, trim |
| answer | String | default `''` |
| askedBy | String | required |
| askedByEmail | String | PII |
| isAlumni, verified | Boolean | default false |
| batch | String | e.g. "2022" |
| avatar, avatarColor, streamColor | String | presentation data (initials, Tailwind classes) |
| collegeId | ObjectId -> College | default null |
| college, collegeSlug | String | denormalised |
| stream | String | |
| tags[] | [String] | |
| helpful, replies | Number | default 0. **No endpoint increments them** |
| answeredBy | String | |
| answeredAt | Date | |
| approvalStatus | enum | default `pending` |

Indexes: `{approvalStatus:1,createdAt:-1}`, `{stream:1,approvalStatus:1}`, `{collegeSlug:1}`.

Behaviour:

- `POST /api/qna` is public and runs `QnA.create(req.body)`. **Mass assignment**: the caller can set `approvalStatus:'approved'`, `answer`, `answeredBy`, `verified`, `isAlumni`, `helpful`, `collegeId` and anything else. The recaptcha middleware is not applied to this route (only the rate limiter).
- `GET /api/qna?admin=true` is **unauthenticated** and returns every status.
- `GET /api/qna/:id` is public for any status and returns `askedByEmail`.
- Public list: `approvalStatus='approved'` and `answer != ''`, with a regex search over `question`, `answer` and `college`.
- The admin bulk upload defaults to `approved`.

### 2.9 Activity (collection `activities`)

Timestamps on. Append-only student event log.

| Field | Type | Notes |
|---|---|---|
| student | ObjectId -> Student | required |
| type | enum `college_view`, `compare`, `predictor_use`, `search`, `save_college` | required |
| collegeSlug, collegeName | String | default null (name is denormalised) |
| meta | Mixed | default null (e.g. `{college1, college2}`). Client-controlled, unbounded |

Indexes: `{student:1,createdAt:-1}`, `{student:1,type:1}`. No TTL or cap. Stats query: `$match student` then group by `type` with `$addToSet` of slugs (distinct count).

### 2.10 Notification (collection `notifications`)

Timestamps on.

| Field | Type | Notes |
|---|---|---|
| title, message | String | required, trim |
| type | enum `announcement`, `deadline`, `exam`, `cutoff`, `result`, `status`, `general` | default `announcement` |
| link | String | default `''` |
| audience | enum `all`, `stream`, `city`, `student` | default `all` |
| stream, city | String | default `''` (used when audience matches) |
| student | ObjectId -> Student | default null (when audience = `student`) |
| isActive | Boolean | default true |
| createdByName | String | default `Admin` |

Indexes: `{audience:1,isActive:1,createdAt:-1}`, `{student:1,createdAt:-1}`.

Student read filter: `isActive && (audience=all OR (audience=student AND student=me) OR (audience=stream AND stream=profile.stream) OR (audience=city AND city=profile.city))`, newest 40. Matching is **exact string**, so "Pune" and "pune" differ. Read state lives in `Student.readNotifications`; "mark read" adds the id of **every** matching notification, not just the 40 shown.

### 2.11 WhatsAppMessage (collection `whatsappmessages`)

Timestamps on. Doubles as the drip queue.

| Field | Type | Notes |
|---|---|---|
| lead | ObjectId -> Lead | indexed |
| phone | String | required, raw 10 digits (normalised at send: `91` + number) |
| type | String | required: `welcome`, `followup_1`, `followup_2` (free string) |
| template | String | Meta template name |
| bodyParams | [String] | holds first name and interest (PII) |
| status | enum `pending`, `sent`, `failed`, `skipped`, `cancelled` | default `pending` |
| scheduledFor | Date | default now |
| sentAt | Date | |
| attempts | Number | default 0 (max 3 in code) |
| providerMessageId | String | |
| error | String | |

Indexes: `lead`, `{status:1,scheduledFor:1}`. Admin log reads populate `lead` (`name phone bookingRef source`).

---

## 3. Auth model

| Aspect | Admin | Agent | Student | College partner |
|---|---|---|---|---|
| Store | `admins` | `agents` | `students` | `collegeleadapis` |
| Login | `POST /api/auth/login` | `POST /api/agents/login` | `POST /api/students/{register,login,google}` | none |
| Credential | email + password | email + password | email + password, or Google | `X-API-Key` / Bearer |
| Hashing | bcryptjs cost 10 (pre-save) | same | same (only when a password is set) | none (plaintext key) |
| Min password | 6 (model and change-password) | none in schema, 6 on admin reset only | 6 (model) | n/a |
| JWT payload | `{id}` | `{id, type:'agent'}` | `{id, role:'student'}` | n/a |
| Expiry | `JWT_EXPIRE` or `7d` | `JWT_EXPIRE` or `7d` | **`30d` fixed** | n/a |
| Verified in | `protect` | `protectAgent` | `studentProtect` | `protectCollegeApi` |
| Per-request DB check | loads Admin, rejects missing or `!isActive` | loads Agent, rejects missing or inactive | loads Student, rejects missing or inactive | loads config, rejects inactive, IP allowlist |
| Authorization | `adminOnly` (role === `admin`) | `checkPermission(p)` using the code-side role map | own-row scoping by `req.student._id` | scope filter on slug/name |

- All three JWT types are signed with the **same `JWT_SECRET`** and default algorithm. `protect` does not check any `type` or `role` claim: any validly signed token whose `id` matches an Admin document passes. `protectAgent` and `studentProtect` do check their claim. `protectAdminOrAgent` is used for upload.
- **Transport**: `Authorization: Bearer` only. `cookie-parser` is mounted but no cookie is ever set or read. CORS has `credentials:true`, which is unused. The frontends keep tokens in **localStorage** (`adminToken`, `agentToken`, `cp_student_token`, plus `adminData`, `agentData`, `cp_student_data`), so an XSS equals account takeover.
- **No refresh tokens, no revocation, no logout invalidation** (`/logout` is a no-op). Changing a password does not invalidate existing tokens. Deactivating a user does take effect, since `isActive` is read per request.
- **No password reset or forgot-password flow** for any role. Admin has `change-password` only. Agent passwords are reset by an admin.
- **Google login** (`POST /api/students/google`, body `{credential, userInfo}`):
  - the controller sends `credential` to `https://www.googleapis.com/oauth2/v3/userinfo` as an **access token** (the `OAuth2Client` it creates is never used, so there is no ID-token or audience check);
  - **if that call fails, it trusts `userInfo.email/sub/name/picture` from the request body**. Critical;
  - then `findOne({$or:[{googleId},{email}]})`. An existing local account with the same email is **silently linked** (`googleId` set, `authProvider` flipped to `google`, the password is kept), and `email_verified` is never checked;
  - a new user gets `isVerified:true`.
- **Student login branch**: a Google-only account (no password) is told to use Google.
- **Enumeration**: register says "Email already registered" (reveals accounts). Login messages are generic.
- Rate limits: `/api/auth/login`, `/api/students/login`, `/api/students/register`, `/api/agents/login` get 20 requests per 15 minutes per IP. `/api/students/google` has **no** auth limiter.
- **Permission flags** live in code (`ROLES`) plus `Agent.customPermissions`. A role change takes effect on the next request (permissions are not baked into the JWT). The agent login response returns the resolved `permissions[]` to the client for UI gating.
- Admin vs agent `super_admin`: an Agent with role `super_admin` is **not** an Admin. It has all permissions only on routes guarded by `checkPermission`, and cannot reach admin-only routes.
- Partner auth: key lookup `findOne({apiKey})`, key from header or Bearer (deliberately not from the query string), per-key rate limit.

---

## 4. PII inventory and exposure

| Data | Stored in | Returned to | Logged / copied to |
|---|---|---|---|
| Lead name, phone (raw), email, message, preferred date/time | `leads` | admin (full doc), assigned agent (full doc), partner college (`publicLead`: name, phone, email, message, utm, status), student (`/me/counselling` subset, matched by phone OR email), **public merge response (name, bookingRef, status)** | `CollegeLeadDelivery.leadName/leadPhone/requestBody`, `WhatsAppMessage.phone/bodyParams`, admin notification emails (phone in the HTML body) |
| Lead ipAddress, userAgent, referrer | `leads` | admin and agent full-document responses | not in the partner payload |
| Student name, email, phone, city, dob, stream, class, bio | `students` | self (`getProfile` returns the entire document), admin (`/api/students/all` returns whole documents, including `documents[].dataUrl`) | `Review.userEmail`, `Review.userName` copied from the profile |
| Student public profile | `students` | **anyone** via `GET /profile/:username` (name, bio, course, college, skills, avatar, city, stream, profileViews). There is no opt-out or consent flag | n/a |
| Student documents (marksheets, ID proof as base64) | embedded in `students` | self and admin list | n/a |
| Student behaviour (views, compare, saved, applications, predictions) | `students`, `activities` | self; admin aggregates | unbounded |
| Review userEmail, QnA askedByEmail | `reviews`, `qnas` | **public** (full documents) | n/a |
| Partner contact (name, email, phone) | `collegeleadapis.contact` | admin | n/a |
| Credentials | all collections | partner secret via `/reveal` (admin) | n/a |

Logging: `morgan('dev')` logs method and URL only (no bodies), so the cron secret in `?secret=` and any query-string PII would be logged. Controllers log `bookingRef`, error messages and stack traces. `console.error(error)` in `protect` may log token errors. The mailer sends lead name, phone and booking details to a **hard-coded personal Gmail address** (`ADMIN_EMAIL` constant in `utils/mailer.js`) over SMTP with `tls.rejectUnauthorized:false`.

Retention: nothing expires. Hard delete of a lead leaves PII in deliveries and WhatsApp rows. No consent timestamps (no record of consent to be contacted, to WhatsApp messaging, or to sharing with partner colleges). Under India's DPDP Act this needs a purpose and consent record plus an erasure path (treat as a requirement to confirm with counsel, not legal advice).

Rebrand strings to decide on (not guessed here): booking prefix `CP`, API key prefixes `cp_live_`/`cps_`, header names `X-CollegePune-*`, the test payload email `test@collegepune.com`, the mailer `ADMIN_EMAIL` and the `from` name, and the CORS allow-list. Per the project memory, outbound emails move to `@collegedelhi.in`.

---

## 5. PostgreSQL mapping proposal

### 5.0 Platform decisions

1. **Auth**: use Supabase Auth for students, admins and agents (`auth.users`). Import bcrypt hashes into `auth.users.encrypted_password` (bcryptjs `$2a$/$2b$` is compatible), so no forced reset. Migrate `googleId` into an `auth.identities` Google row. This gives refresh tokens, revocation, email verification and password reset for free, and removes the Google bypass.
2. App tables keyed to `auth.users(id)`: `staff_users` for admins and agents, `student_profiles` for students.
3. Staff authorization: `staff_users.kind in ('admin','agent')`, `role text`, and a `staff_permissions` view or a `has_permission(text)` SECURITY DEFINER function. Seed the `ROLES` map into `role_permissions(role, permission)` so it is data, not code.
4. Enums: use `text` plus `CHECK` for sets that may change (`source`, `type`), and native Postgres enums only for closed, stable sets. Both are shown below as CHECK for ease of migration.
5. Phone: store `phone` as 10-digit national text with `CHECK (phone ~ '^[6-9][0-9]{9}$')`, and add a generated `phone_e164 = '+91'||phone`. Keep a nullable `phone_country` if foreign numbers ever matter (today the regex rejects them).
6. Email: `citext`, with a sane check (or none, rely on the app), and **not** the 2-3 char TLD regex.
7. Use `timestamptz`, `created_at default now()`, and a shared `set_updated_at()` trigger. Day buckets for dashboards use `(created_at AT TIME ZONE 'Asia/Kolkata')::date`.
8. Search: replace unescaped `$regex` with `pg_trgm` GIN plus `ILIKE` on escaped input.
9. Server-side pagination and a whitelist for sort columns.

### 5.1 `leads` and children

```sql
create table leads (
  id uuid primary key default gen_random_uuid(),
  legacy_mongo_id text unique,
  booking_ref text not null unique,              -- keep legacy refs; new ones from a sequence
  name text not null check (char_length(name) >= 2),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email citext,
  stream text not null default '',
  course text not null default '',               -- mirror of latest interest (or derive via view)
  preferred_date text not null default '',       -- free text today; add preferred_on date if parseable
  preferred_time text not null default '' check (preferred_time in ('morning','afternoon','evening','')),
  source text not null default 'counselling_page' check (source in (/* 29 LEAD_SOURCES */)),
  source_url text not null default '',
  source_page text not null default '',
  utm jsonb not null default '{}'::jsonb,        -- or 5 text columns utm_source..utm_content (needed for reporting; prefer columns)
  college_interest text not null default '',     -- latest headline
  college_slug text not null default '',
  college_id uuid references colleges(id) on delete set null,   -- resolve from slug during migration
  message text not null default '',
  submission_count int not null default 1,
  last_submitted_at timestamptz,
  status text not null default 'pending'
    check (status in ('pending','confirmed','completed','cancelled','rescheduled','spam')),
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  assigned_to uuid references staff_users(id) on delete set null,
  assigned_at timestamptz,
  follow_up_date timestamptz,
  session_status text not null default 'not_started'
    check (session_status in ('not_started','completed','no_show','rescheduled')),
  confirmation_date timestamptz,
  pipeline_status text not null default 'new'
    check (pipeline_status in ('new','contacted','interested','followup_scheduled','converted','lost')),
  ip_address inet,                               -- strip '::ffff:' prefix first
  user_agent text, referrer text,
  landed_at timestamptz,
  submitted_at timestamptz not null default now(),
  whatsapp_opt_in boolean, partner_share_consent boolean, consent_at timestamptz,  -- NEW, see traps
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz                          -- soft delete so child PII can be purged deterministically
);
create unique index leads_phone_key on leads (phone) where deleted_at is null;   -- THE dedupe key
create index leads_status_created on leads (status, created_at desc);
create index leads_source on leads (source);
create index leads_created on leads (created_at desc);
create index leads_assignee_status on leads (assigned_to, status);
create index leads_college_slug on leads (college_slug);
create index leads_search_trgm on leads using gin ((name || ' ' || phone || ' ' || coalesce(email,'') || ' ' || booking_ref) gin_trgm_ops);
```

Child tables:

```sql
create table lead_interests (            -- from interests[]; the attribution table partners should be scoped on
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  college_id uuid references colleges(id) on delete set null,
  college_slug text not null default '', college_interest text not null default '',
  course text not null default '', stream text not null default '',
  source text not null default '', source_page text not null default '',
  message text not null default '',      -- NEW: keep each submission's message instead of overwriting
  at timestamptz not null default now()
);
create index on lead_interests (lead_id, at desc);
create index on lead_interests (college_id, at desc);   -- partner scope + "since" cursor
create unique index lead_interests_uniq on lead_interests (lead_id, college_slug) where college_slug <> '';

create table lead_follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  note text not null, next_follow_up_date timestamptz,
  added_by uuid references staff_users(id) on delete set null, added_by_name text,
  created_at timestamptz not null default now()
);
create index on lead_follow_ups (lead_id, created_at desc);

create table lead_notes (                -- from notes[]
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  note text, author_kind text check (author_kind in ('admin','agent','system','partner')),
  author_staff_id uuid references staff_users(id) on delete set null,
  author_label text,                     -- legacy free text ('system', admin name, '<College> (API)')
  created_at timestamptz not null default now()
);
create index on lead_notes (lead_id, created_at);
```

Notes on the mapping:

- Make the merge atomic: an `upsert_lead(...)` SQL function that does `INSERT ... ON CONFLICT (phone) WHERE deleted_at IS NULL DO UPDATE` and inserts the `lead_interests` row in the same transaction. Return only `{booking_ref, duplicate}` to the public caller, **never the existing name or status**.
- Keep `college_*` and `course` on `leads` as a "latest interest" cache (trigger from `lead_interests`) or replace them with a view, so admin screens keep working.
- Add `lead_status_history(lead_id, field, old, new, changed_by, at)` to replace the string notes for state changes (assignment history included).
- Migration pre-checks: duplicate phones; values outside the `status`/`pipelineStatus` enums (bulk update bypass); `bookingRef` nulls; emails with odd formats; phones not matching the regex; `assignedTo` ids that no longer exist; `collegeSlug` values with no match in colleges.
- Resolve duplicates before adding the unique index. Policy: keep the oldest row as the winner, move newer rows' data into `lead_interests` and `lead_notes`, sum `submission_count`.

### 5.2 `college_lead_integrations`

```sql
create table college_lead_integrations (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null unique references colleges(id) on delete cascade,
  college_slug text not null unique, college_name text not null,
  api_key_hash text not null unique,        -- sha256(apiKey); lookup by hash
  api_key_prefix text not null,             -- e.g. 'cp_live_ab12' for display and search
  api_secret_secret_id uuid,                -- Supabase Vault id: HMAC needs the raw secret, so encrypt, do not hash
  key_generated_at timestamptz not null default now(),
  is_active boolean not null default true,
  webhook_enabled boolean not null default false,
  webhook_url text not null default '',
  webhook_method text not null default 'POST' check (webhook_method in ('POST','PUT')),
  webhook_auth_type text not null default 'none' check (webhook_auth_type in ('none','bearer','api_key_header','basic')),
  webhook_auth_header_name text not null default 'X-API-Key',
  webhook_auth_token_secret_id uuid,        -- Vault
  webhook_basic_username text not null default '',
  webhook_basic_password_secret_id uuid,    -- Vault
  webhook_headers jsonb not null default '[]'::jsonb,   -- [{key,value}], block secrets in here
  webhook_field_map jsonb,                  -- {"name":"full_name",...}
  webhook_timeout_ms int not null default 8000 check (webhook_timeout_ms between 1000 and 30000),
  webhook_max_retries int not null default 3 check (webhook_max_retries between 0 and 5),
  source_filter text[] not null default '{}',
  contact_person_name text not null default '', contact_email citext, contact_phone text,
  ip_allowlist cidr[] not null default '{}',  -- or inet[]; allows ranges, not just exact strings
  notes text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
```

- **Do not keep `stats` as columns of truth.** Provide `college_lead_integration_stats` as a view over deliveries and `lead_interests` (total leads, delivered, failed, last_*), plus an `api_call_log` or a counter table updated by an Edge Function (avoids a write on every partner read).
- Migration of keys: existing partners already hold their `cp_live_...` key, so hash the current value and keep their key valid. Rotate only on request. Plaintext values should not be copied into the new database in any readable column.
- `reveal` should become "rotate and show once". Showing a stored secret again requires Vault; prefer rotation.
- Partner lookup runs in an Edge Function or RPC using the service role, not through PostgREST.

### 5.3 `college_lead_deliveries` (outbox plus audit)

```sql
create table college_lead_deliveries (
  id uuid primary key default gen_random_uuid(),
  integration_id uuid not null references college_lead_integrations(id) on delete cascade,
  college_slug text not null,
  lead_id uuid references leads(id) on delete set null,      -- nullable: test rows have no lead (fixes the wrong-collection id)
  booking_ref text not null default '',
  status text not null check (status in ('pending','in_progress','success','failed','skipped')),  -- pending/in_progress are NEW for a real queue
  attempts int not null default 0, next_attempt_at timestamptz,   -- NEW: background retry instead of in-request sleep
  status_code int, duration_ms int,
  url text not null default '',
  request_body jsonb,                       -- PII; see retention below
  response_body text check (char_length(response_body) <= 2000),
  error text not null default '',
  retry_of uuid references college_lead_deliveries(id),     -- NEW: link the retry to the original
  retried_by uuid references staff_users(id) on delete set null,
  is_test boolean not null default false,
  created_at timestamptz not null default now()
);
create index on college_lead_deliveries (integration_id, created_at desc);
create index on college_lead_deliveries (status, created_at desc);
create index on college_lead_deliveries (lead_id);
create index on college_lead_deliveries (next_attempt_at) where status in ('pending','failed');
```

- Drop `leadName` and `leadPhone`. Join to `leads` when needed.
- Retention: purge `request_body` after about 30 to 90 days (pg_cron), or store only the field list and a hash. Partition by month if volume grows.
- Preserve the "never lose the lead" rule: the lead insert and the `pending` delivery insert share a transaction; a worker (pg_cron plus Edge Function using `FOR UPDATE SKIP LOCKED`) does the HTTP call. This moves the call out of the user request and gives real retry with backoff.
- Replay-safe signature: sign `timestamp + '.' + body`.
- Validate `webhook_url` (https only, block private/link-local ranges, no redirects) in the Edge Function.

### 5.4 Students and children

`student_profiles` (id = `auth.users.id`): `name`, `email citext` (mirror of auth email), `phone`, `phone_verified_at`, `city`, `stream`, `class_level` (CHECK of the 5 values), `username citext` unique where not null (CHECK `^[a-z0-9_]{3,30}$`), `bio` (<= 300), `course`, `college`, `graduation_year`, `skills text[]` (CHECK `cardinality <= 10`), `achievements text[]`, `avatar_url` (move base64 avatars to Storage), `google_avatar`, `dob date`, `profile_views int`, `is_public boolean default false` (NEW opt-in for the public profile), `last_login`, `is_active`, `utm_source/medium/campaign`, `referrer`, timestamps. `auth_provider` and `is_verified` come from Auth.

Child tables (all `student_id uuid not null references student_profiles(id) on delete cascade`, RLS own-rows):

| Table | Replaces | Columns / constraints |
|---|---|---|
| `student_saved_colleges` | `savedColleges` + `savedCollegeSlugs` | `(student_id, college_id)` PK, `college_slug`, `created_at`. Drop the unused ObjectId list |
| `student_viewed_colleges` | `viewedColleges` | `(student_id, college_id)` PK, `viewed_at`. Trim to 50 by trigger or on read |
| `student_compare` | `compareList` | `(student_id, college_id)` PK, trigger enforcing max 3 |
| `student_saved_pgs` | `savedPGs` | `(student_id, accommodation_id or slug)` PK |
| `student_applications` | `applications[]` | `id`, `college_slug`/`college_id`, `status` CHECK (interested, applied, admitted, enrolled, rejected), `deadline`, `notes` (<= 500), timestamps, **`unique (student_id, college_id)`** |
| `student_checklist_items` | `checklist[]` | `id`, `text` (<= 200), `done`, `deadline`, `position`; limit 50 |
| `student_predictions` | `predictions[]` | `id`, `exam`, `score text`, `category`, `results_count`, `top jsonb` (array of `{slug,name,probability}`, <= 10), `created_at`; keep latest 20 |
| `student_saved_scholarships` | `savedScholarships[]` | `id`, `name`, `college_slug`, `college_name`, `amount`, `provider`, `eligibility`; `unique (student_id, name, college_slug)` |
| `student_calendar_events` | `calendarEvents[]` | `id`, `title`, `date`, `type` CHECK (custom, exam, deadline), `notes` |
| `student_documents` | `documents[]` | `id`, `name`, `doc_type`, `storage_path`, `size_bytes`, `mime_type`, `created_at`. **File bytes go to a private Supabase Storage bucket**, with a limit of 15 files per student and a real server-side size limit |
| `notification_reads` | `readNotifications[]` | `(student_id, notification_id)` PK, `read_at` |

Query consequences: saved-college and application reads become simple selects with no read-modify-write races. `getApplicationsOverview` becomes a `GROUP BY college_id, status`.

### 5.5 `staff_users` (Admin and Agent)

```sql
create table staff_users (
  id uuid primary key references auth.users(id) on delete cascade,
  legacy_mongo_id text unique, legacy_collection text check (legacy_collection in ('admins','agents')),
  kind text not null check (kind in ('admin','agent')),
  name text not null check (char_length(name) >= 2),
  email citext not null unique,
  role text not null default 'college_manager'
    check (role in ('admin','super_admin','college_manager','blog_manager','content_manager','full_access','lead_manager','sales_person','custom')),
  custom_role_name text not null default '',
  custom_permissions text[] not null default '{}',   -- CHECK each element is one of the 32 strings
  is_active boolean not null default true,
  created_by uuid references staff_users(id),         -- Agent.createdBy -> Admin
  last_login timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (kind <> 'admin' or role = 'admin')
);
create table role_permissions (role text, permission text, primary key (role, permission));  -- seeded from ROLES
```

- Drop `password` (Auth owns it).
- Drop the self-reported `stats`. Derive from `created_by` / `updated_by` on content tables or an `audit_log`. If kept, make them a view.
- `has_permission(p)`: `custom_permissions` when `role='custom'`, else `role_permissions`.
- Enforce at least one active admin.
- Check migrated admin accounts for the old hardcoded bootstrap password (force reset where unsure).

### 5.6 Reviews

```sql
create table reviews (
  id uuid primary key default gen_random_uuid(), legacy_mongo_id text unique,
  college_id uuid not null references colleges(id) on delete cascade,
  student_id uuid references student_profiles(id) on delete set null,
  user_name text not null, user_email citext,                   -- PII: revoke from anon
  rating smallint not null check (rating between 1 and 5),
  title text not null default '', comment text not null check (char_length(comment) >= 10),
  pros text[] not null default '{}', cons text[] not null default '{}',
  course text, year text,
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index reviews_one_per_student on reviews (student_id, college_id) where student_id is not null;
create index on reviews (college_id, approval_status);
create index on reviews (approval_status, created_at desc);
create index on reviews (student_id);
```

- Drop `collegeSlug` and `collegeName` (join `colleges`).
- Maintain `colleges.rating` and `review_count` with a trigger on insert, update and delete (fixes the stale values after reject or delete). Or compute through a view.
- Expose `public_reviews` (approved only, no email) as a view.

### 5.7 QnA

`qna_questions`: `id`, `legacy_mongo_id`, `question text not null`, `answer text not null default ''`, `asked_by text not null`, `asked_by_email citext`, `is_alumni`, `batch`, `verified`, `college_id uuid null references colleges on delete set null`, `stream`, `tags text[]`, `helpful int`, `replies int`, `answered_by text`, `answered_at`, `approval_status` CHECK, timestamps. Drop `avatar`, `avatarColor`, `streamColor` (presentation, derive in the UI) and the denormalised `college`/`collegeSlug`. Indexes: `(approval_status, created_at desc)`, `(stream, approval_status)`, `(college_id)`, plus a trigram GIN for search on `question`/`answer`. If `helpful`/`replies` get an endpoint, model votes and replies as child rows.

### 5.8 Activity

`student_activity(id bigint identity, student_id uuid not null references student_profiles on delete cascade, type text not null check (type in ('college_view','compare','predictor_use','search','save_college')), college_id uuid null, college_slug text, meta jsonb check (pg_column_size(meta) < 2048), created_at timestamptz default now())`. Indexes `(student_id, created_at desc)` and `(student_id, type)`. Drop `collegeName` (join). Retention: 12 months via pg_cron, or partition by month. Dashboard stats through a view or a rolling counter table.

### 5.9 Notifications

```sql
create table notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null, message text not null,
  type text not null default 'announcement' check (type in ('announcement','deadline','exam','cutoff','result','status','general')),
  link text not null default '',
  audience text not null default 'all' check (audience in ('all','stream','city','student')),
  stream text not null default '', city text not null default '',
  student_id uuid references student_profiles(id) on delete cascade,
  is_active boolean not null default true,
  created_by uuid references staff_users(id) on delete set null, created_by_name text not null default 'Admin',
  created_at timestamptz not null default now(),
  check (audience <> 'student' or student_id is not null),
  check (audience <> 'stream' or stream <> ''),
  check (audience <> 'city' or city <> '')
);
create index on notifications (audience, is_active, created_at desc);
create index on notifications (student_id, created_at desc);
```

Normalise the `stream` and `city` match (case-insensitive, or use lookup ids). "Mark all read" should only insert the ids of notifications currently visible.

### 5.10 WhatsApp messages

```sql
create table whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete cascade,     -- fixes orphan PII after lead delete
  phone text not null,                                      -- or drop and join leads.phone
  type text not null check (type in ('welcome','followup_1','followup_2')),
  template text not null default '', body_params text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','sending','sent','failed','skipped','cancelled')),
  scheduled_for timestamptz not null default now(),
  sent_at timestamptz, attempts smallint not null default 0, provider_message_id text, error text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (lead_id, type)                                    -- prevents double-queueing
);
create index on whatsapp_messages (scheduled_for) where status = 'pending';
create index on whatsapp_messages (lead_id);
```

The worker claims rows with `UPDATE ... SET status='sending' WHERE id IN (SELECT id ... FOR UPDATE SKIP LOCKED LIMIT 50) RETURNING *`, which stops double sends. Add exponential backoff using `scheduled_for`. Cancel pending rows when a lead becomes `spam`, `converted` or is deleted. Require `leads.whatsapp_opt_in` before queueing.

---

## 6. Row-Level-Security guidance

Default stance: `ENABLE ROW LEVEL SECURITY` and `FORCE` it on every table here, with no policy meaning no access. The Express backend (or Edge Functions) should connect with the **service role** (bypasses RLS) as it does today, while the browser uses the anon key. If the migration keeps Express as the only caller, RLS is defense-in-depth. If the frontend will call Supabase directly, use the policies below.

Helpers (SECURITY DEFINER, stable): `is_admin()`, `is_staff()`, `has_permission(text)`, `current_student()` (= `auth.uid()` if it exists in `student_profiles`).

| Table | anon | student (authenticated) | agent | admin | Notes |
|---|---|---|---|---|---|
| `leads` | **no direct insert or select**. Create only via the `upsert_lead` RPC or an Edge Function (reCAPTCHA, rate limit, normalisation). Never returns existing PII | none (see `/me/counselling` below) | `SELECT/UPDATE` where `assigned_to = auth.uid()` (limited columns for update: `pipeline_status`, `follow_up_date`) | all | Public insert via a policy would allow mass-assignment of `status`, `assigned_to`, etc. Use the RPC. Hide `ip_address`, `user_agent` from agents with a view if not needed |
| `lead_interests`, `lead_follow_ups`, `lead_notes` | none | none | via parent lead ownership (`exists (select 1 from leads l where l.id = lead_id and l.assigned_to = auth.uid())`) | all | follow-ups: insert by the assignee only |
| `student counselling view` | none | `SELECT` on a view of leads matched by **verified** phone/email only (require `phone_verified_at`) and limited columns | none | all | Closes the unverified-phone lookup |
| `college_lead_integrations` | none | none | none | all (secrets only via Vault, never selectable) | Partner API runs in an Edge Function with the service role |
| `college_lead_deliveries` | none | none | none | `SELECT`, retry via RPC | Partner reads their own rows via the Edge Function (column-limited) |
| `student_profiles` | none (public profile through a view `public_profiles` with `is_public = true` and a minimal column list) | `SELECT/UPDATE` own row (`id = auth.uid()`), cannot change `is_active`, `username` rules via trigger | none | all | Never expose `dob`, `phone`, `email` in the public view |
| `student_*` child tables, `student_activity`, `notification_reads` | none | all operations where `student_id = auth.uid()` (`WITH CHECK` same) | none | read-only aggregates | `student_documents` metadata own-rows; Storage policy: bucket private, path prefix = `auth.uid()` |
| `student_applications` | none | own rows | none | `SELECT` for overview stats | |
| `notifications` | none | `SELECT` where `is_active` and (`audience='all'` or `student_id=auth.uid()` or stream/city match own profile) | none | all | |
| `reviews` | `SELECT` through `public_reviews` (approved, no email). `INSERT` only via RPC/Edge Function that forces `approval_status='pending'` | `INSERT` own (forces `student_id = auth.uid()`, pending), `SELECT` own | none | moderate (update status, delete) | Do not give anon table access: the email column and non-approved rows leak |
| `qna_questions` | `SELECT` approved and answered via a view without `asked_by_email`. `INSERT` through RPC that whitelists `question, asked_by, asked_by_email, college_id, stream` and forces `pending`, empty `answer`, zero counters | same | none | all | Fixes mass assignment and the `admin=true` bypass |
| `staff_users` | none | none | `SELECT` own row | all (manage agents) | Agents cannot edit `role` or `custom_permissions` |
| `role_permissions` | none | none | `SELECT` | all | |
| `whatsapp_messages` | none | none | none | `SELECT` (log) | The worker uses the service role. Cron endpoint requires a secret in a header, fail-closed when unset |

Additional RLS and API rules:

- Column-level: `REVOKE SELECT (user_email) ON reviews FROM anon, authenticated`, and the same for `asked_by_email`.
- Rate limiting and reCAPTCHA must sit in front of the RPC (Edge Function), since PostgREST does not give per-IP limiting. Make reCAPTCHA fail-closed after the launch period, with a manual-review queue for tokenless submissions.
- Partner API: authenticate by key hash in an Edge Function; enforce scope through `lead_interests.college_id`; return only the `publicLead` column set.
- Service-role keys must not appear in any browser bundle.

---

## 7. Data-quality and privacy traps (checklist)

Data quality:

1. Phone stored raw and unverified. No `+91` or space normalisation server-side, since the route regex rejects those inputs outright. Foreign numbers are impossible.
2. Duplicate leads may exist in production (unique index possibly not built; the dedupe script is missing). Audit before adding the unique index.
3. Email regex rejects TLDs of 4+ characters (`.tech`, `.online`, `.info`, `.store`). The route-level `isEmail` accepts them, so the model throws a ValidationError and the student sees a generic 500. Student, Admin and Lead all share this regex. Fix in the schema (or drop it).
4. `bulkUpdateStatus` uses `updateMany` without validators, so `status` may hold values outside the enum. `PUT /:id/status` can set `assignedTo` to any value.
5. Headline fields are overwritten on merge (`message`, `collegeInterest`, `course`), so earlier messages are lost and partner scope loses earlier colleges.
6. `status` and `pipelineStatus` can disagree (partner write-back only changes the second).
7. `bookingRef` collisions produce 500s; IDs are time-derived and guessable.
8. `Delivery.lead` holds the integration id for test rows; `skipped` status is never written; overview counts include test rows.
9. Denormalised names (`collegeName`, `collegeInterest`, `collegeSlug` as text) have no FK, and partner scope falls back to a regex on the display name.
10. Counters (`stats.*`, `Agent.stats`, `Review` average, `College.rating`) are denormalised and drift. Agent stats are self-reported.
11. Embedded unbounded arrays: `Student.readNotifications`, `Lead.notes`/`interests`, `Student.documents`. Base64 documents (15 x 3MB declared, plus ~33% base64 overhead, against Mongo's 16MB document limit) can make `save()` fail for the whole student document. Request body limit is 50mb.
12. Free-text `preferred_date`, `source` inside `interests[]`, `WhatsAppMessage.type`.
13. `Student.savedColleges` (ObjectIds) is dead data; `savedCollegeSlugs` is the live list. Slug renames orphan saved items.
14. Student read-modify-write on whole documents means concurrent requests can lose updates.
15. Notifications match stream and city by exact string.
16. Unescaped user regex in admin and agent search (`$regex: search`) allows ReDoS and wildcard abuse. `sortBy` accepts any field.
17. Timezone drift: day filters are IST-anchored, week/month are server-local.
18. A hard delete of a lead leaves orphan `CollegeLeadDelivery` and `WhatsAppMessage` rows containing PII.

Privacy and security:

19. Google login trusts client-supplied `userInfo` (account takeover), has no audience or `email_verified` check, and silently links local accounts.
20. `POST /api/leads` merge response discloses the owner's name, booking ref and status to anyone who submits their phone. Anyone can also append interests and re-open a closed lead for a number they do not own, and trigger delivery to another college's CRM.
21. `GET /me/counselling` matches leads by the student's self-set, unverified `phone` (or `email`), so a student can read other people's lead status and message text.
22. Plaintext `apiKey`, `apiSecret`, `authToken`, `basicPassword`. The key is searchable in the admin list. `/reveal` returns the secret.
23. `QnA.create(req.body)` mass assignment, `?admin=true` public bypass, public `GET /:id` for any status. Reviews: public `status` filter and no-filter listing expose pending/rejected rows. `userEmail` and `askedByEmail` are public.
24. WhatsApp cron endpoint is open when no secret is configured, and the secret is accepted in the query string (logged by morgan). No consent, no STOP handling.
25. One shared `JWT_SECRET`, no `type` claim on admin tokens, 7d and 30d lifetimes, no revocation or refresh, tokens in localStorage, no password reset flow, no email verification. `/api/students/google` is not rate limited.
26. PII sent to a hard-coded personal Gmail with TLS verification disabled; lead PII copied into delivery and WhatsApp tables; no retention or erasure path; the public profile has no opt-out; admin list endpoints return whole student documents, including document data URLs.
27. reCAPTCHA is fail-open, `source` and `collegeSlug` are client-controlled, no field length limits on public forms.
28. Webhook URL is fetched with redirects followed (SSRF); signature does not cover the timestamp (replay); `ipAllowlist` is exact-string and only for the pull API.
29. The partner payload and pull API share lead PII with colleges without a recorded consent flag.

---

## 8. Suggested migration order

1. Create `staff_users`, `student_profiles` and import credentials into Auth (hashes, Google identities).
2. Load `colleges` first (FK target), then `leads` with the dedupe policy, then the lead children, `lead_interests` seeded from `interests[]` plus the headline fields for rows without interests.
3. Load `college_lead_integrations` (hash keys, move secrets to Vault), then deliveries (drop PII fields, apply the retention cut).
4. Load student children, `notifications` and `notification_reads` (flatten `readNotifications`), `reviews`, `qna_questions`, `student_activity` (apply the retention window), `whatsapp_messages` (only rows still `pending` are operationally relevant).
5. Run the checks in section 7 (items 2 to 4) before enabling the unique and CHECK constraints, and keep `legacy_mongo_id` until the cutover is confirmed.
