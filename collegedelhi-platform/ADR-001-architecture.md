# ADR-001: Delhi platform architecture

**Decision:** a separate Delhi backend (`api/`), database (`database/`) and admin (`admin/`), in their own folders. Nothing is added to Pune's live system.

## Why separate, not the same files as Pune
- The deployed Delhi backend is an older, smaller copy of Pune with no source on this machine.
- Pune's code has Critical findings (Google login trusts client data, committed DB credential, debug seeding route, public PII). Copying it would copy them.
- Separate deployments mean a Delhi mistake cannot break Pune, and the reverse.

## Choices
| Area | Choice | Reason |
|---|---|---|
| Database | MySQL / MariaDB (mysql2), phpMyAdmin-importable SQL in `database/` | **Changed 2026-12-03 from Supabase/Postgres:** the owner hosts on Hostinger, which offers MySQL. Unique phone for lead dedupe kept; JSON stored as LONGTEXT; `ON UPDATE CURRENT_TIMESTAMP` replaces triggers |
| API | Express (plain JavaScript ES modules) + zod; TypeScript is a later step | keeps Pune's REST shape, so the Delhi site works unchanged |
| IDs | uuid, exposed as `_id` in responses | existing site reads `_id` |
| Auth | httpOnly cookie, signed JWT, tokenVersion | no token in localStorage |
| Admin | Next.js static export served by the API at `/admin` | same-origin cookie, nothing extra to host; see `HOSTINGER.md` |
| Tests | real MariaDB via `TEST_DATABASE_URL` (database name must contain test/tmp/scratch) | the suite empties that database |

## Rules carried over from the audit
- Public endpoints return published rows only and never email, phone or API keys.
- Public submits (Q&A, reviews, alumni) are stored as `pending`.
- Slugs are unique, with a history table for redirects.
- No base64 images in rows; image URLs only.
- Leads are one per phone and merge on repeat.

## Out of scope for now
Online-university vertical, WhatsApp cron, college lead API and CRM webhook. They follow the same pattern and come later.
