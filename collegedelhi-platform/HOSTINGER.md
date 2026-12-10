# Putting the API, database and admin on Hostinger

Nothing here has been deployed for you. These are the steps to do it yourself.
You need a Hostinger plan with **Node.js hosting** (Business or Cloud) and a **MySQL database**.

## 1. Create the database

1. hPanel > **Databases > Management**. Create a database, a user and a password. Note the host (usually `localhost`), database name and user.
2. Click **Enter phpMyAdmin** for that database.
3. **Import** `database/hostinger-schema.sql` first, then `database/hostinger-data.sql`.
   - The schema creates all tables (admins, colleges, courses, exams, blogs, leads, reviews, media, listing pages, redirects, automations and so on).
   - The data file loads the colleges, courses, exams, blogs and settings the site starts with. It contains **no leads and no admin accounts**.
4. If an import times out, import the data file in a second try; both files are safe to re-run on an empty database.

## 2. Build the admin panel (on your computer)

```powershell
cd collegedelhi-platform\admin
npm install
npm run export
```

This writes the finished admin into `api\admin-dist`. The API serves it at `/admin`, so there is nothing else to host.

## 3. Upload the API

1. Upload the `api` folder (including `admin-dist` and `uploads`, but **not** `node_modules` or `.env`) to a Node.js app: hPanel > **Websites > Node.js**.
   Set the entry file to `src/server.js` and the Node version to 20 or newer, then run **NPM install**.
2. Set these environment variables in the Node.js panel (names are in `api/.env.example`):

   | Name | Value |
   |---|---|
   | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | from step 1 |
   | `JWT_SECRET` | 32+ random characters, for example `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `NODE_ENV` | `production` |
   | `CORS_ORIGINS` | `https://collegedelhi.in,https://www.collegedelhi.in` |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | your first admin sign-in (10+ characters) |
   | `UPLOAD_DIR` | a folder that survives redeploys, for example `/home/<user>/cd-uploads` |

3. Start the app. On first start it creates the first admin from `SEED_ADMIN_*` because the admins table is empty.
4. **Remove `SEED_ADMIN_PASSWORD`** from the environment and restart. Change your password under **Team & account**.
5. Open `https://<your-api-domain>/admin/` and sign in.

## 4. Images

Logos for the starter colleges live in `api/uploads/colleges`. Copy that folder into your `UPLOAD_DIR` (as `colleges`). New images uploaded from **Images** in the admin go to `UPLOAD_DIR` automatically.
Back up that folder with the database: the database stores only the file names.

## 5. Connect the website

In the site's environment (Vercel or wherever it runs) set `NEXT_PUBLIC_API_URL` to `https://<your-api-domain>/api` and redeploy the site.
The site then reads colleges, courses, exams, blogs, listing pages (`/best/<slug>`) from this API, and lead forms post to it.

## 6. Email (lead alerts, daily summary)

Email automations ship **switched off**. To use them:

1. Create a mailbox in hPanel > **Emails**.
2. Add `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` to the environment and restart.
3. In the admin: **Settings > Send test email**, then switch on the automations you want under **Automations**.

## 7. Routine care

- **Backup:** Settings > Download backup (content, leads, settings, automations; not passwords). Also use phpMyAdmin **Export** now and then.
- **Scheduled posts** and follow-up reminders run inside the API every minute, so the Node app must stay running.
- **Roles:** Super admin does everything. Editor manages content, images and reviews. Counsellor sees leads only.
- **Redeploying:** upload new code over the old; never overwrite `UPLOAD_DIR` or the database.

## What the admin controls

Leads (assign, follow-up dates, status, notes, timeline, CSV export, manual add), colleges, courses, exams, blogs (with scheduled publishing), listing pages (filters, pinned colleges, FAQs, noindex), reviews, Q&A and alumni moderation, images, site sections, redirects, page SEO, site settings, automations with a run log, the SEO keyword plan, team members and an activity log.

## Not yet connected to the website

The website does not read **Site sections**, **Redirects**, **Page SEO** or public **Settings** yet; the API serves them (`/api/blocks`, `/api/redirects`, `/api/page-seo`, `/api/site-settings`) but the pages ignore them. Listing pages (`/best/<slug>`) are connected.
