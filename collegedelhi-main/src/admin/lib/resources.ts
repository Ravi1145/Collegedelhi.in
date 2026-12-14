export type FieldType = "text" | "textarea" | "number" | "bool" | "json" | "select" | "image" | "datetime" | "filters" | "colleges"
export type Field = { key: string; label: string; type?: FieldType; options?: string[]; wide?: boolean; hint?: string; rows?: number; imageButton?: boolean; defaultValue?: unknown }
export type Col = { key: string; label: string; kind?: "status" | "bool" | "date" | "image" }
export type ResourceCfg = {
  label: string; singular: string; titleKey: string; endpoint: string; columns: Col[]; fields: Field[]
  extraJson?: boolean; hardDelete?: boolean; hasStatusFilter?: boolean; blurb?: string; newDefaults?: Record<string, unknown>
}

const STATUS = ["draft", "published", "archived"]
const status: Field = { key: "status", label: "Status", type: "select", options: STATUS, defaultValue: "draft" }
const j = (key: string, label: string): Field => ({ key, label: `${label} (JSON)`, type: "json", wide: true })
const schedule: Field = { key: "publishAt", label: "Publish automatically at", type: "datetime", hint: "Leave the status on Draft and pick a time: the site publishes it by itself." }
const seo: Field[] = [{ key: "meta_title", label: "SEO title", wide: true }, { key: "meta_desc", label: "SEO description", type: "textarea", wide: true, rows: 3 }]

export const BLOCK_TYPES = ["hero", "banner", "announcement", "testimonial", "video", "video_section", "page_content", "faq", "partner", "stat", "cta"]
export const SORTS = ["featured", "rating", "nirf", "fees_low", "fees_high", "placement", "name"]

export const RESOURCES: Record<string, ResourceCfg> = {
  colleges: {
    label: "Colleges", singular: "college", titleKey: "name", endpoint: "colleges", hasStatusFilter: true,
    columns: [{ key: "logo_base64", label: "", kind: "image" }, { key: "name", label: "Name" }, { key: "city", label: "City" }, { key: "type", label: "Type" }, { key: "nirf_rank", label: "NIRF" }, { key: "isFeatured", label: "Featured", kind: "bool" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "name", label: "Name" }, { key: "slug", label: "URL slug", hint: "Changing it keeps the old URL redirecting." }, { key: "short_name", label: "Short name" },
      { key: "type", label: "Type" }, { key: "stream", label: "Stream" }, { key: "city", label: "City" }, { key: "location", label: "Area" },
      { key: "affiliation", label: "Affiliation" }, { key: "established", label: "Established", type: "number" }, { key: "naac_grade", label: "NAAC grade" },
      { key: "nirf_rank", label: "NIRF rank", type: "number" }, { key: "fees_min", label: "Fees min (₹/yr)", type: "number" }, { key: "fees_max", label: "Fees max (₹/yr)", type: "number" },
      { key: "avg_placement", label: "Avg package (₹/yr)", type: "number", hint: "In rupees per year, e.g. 553000." }, { key: "highest_pkg", label: "Highest package (₹/yr)", type: "number" },
      { key: "total_students", label: "Students", type: "number" }, { key: "website", label: "Website" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" },
      { key: "logo_base64", label: "Logo", type: "image" }, { key: "image_filename", label: "Cover image", type: "image" },
      { key: "isFeatured", label: "Featured on homepage", type: "bool" }, status, schedule,
      { key: "address", label: "Address", wide: true }, { key: "about", label: "About", type: "textarea", wide: true, rows: 8 }, ...seo,
      j("courses_fees", "Courses & fees"), j("highlights", "Highlights"), j("top_recruiters", "Top recruiters"), j("faqs", "FAQs"),
      j("placement_stats", "Placement stats"), j("cutoffs", "Cutoffs"), j("admission_process", "Admission process"), j("facilities", "Facilities"),
      j("scholarships", "Scholarships"), j("rankings", "Rankings"), j("specializations", "Specializations"), j("entrance_exams", "Entrance exams"),
      j("quick_info", "Quick info"), j("placement_by_sector", "Placement by sector"), j("hostel_info", "Hostel info"),
    ],
  },
  courses: {
    label: "Courses", singular: "course", titleKey: "name", endpoint: "courses", extraJson: true, hasStatusFilter: true,
    columns: [{ key: "name", label: "Name" }, { key: "level", label: "Level" }, { key: "stream", label: "Stream" }, { key: "duration", label: "Duration" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "name", label: "Name" }, { key: "slug", label: "URL slug" }, { key: "fullName", label: "Full name" }, { key: "shortName", label: "Short name" },
      { key: "level", label: "Level" }, { key: "stream", label: "Stream" }, { key: "mode", label: "Mode" }, { key: "duration", label: "Duration" }, { key: "image_filename", label: "Image", type: "image" }, status, schedule,
      { key: "description", label: "Description", type: "textarea", wide: true, rows: 8 }, ...seo,
    ],
  },
  exams: {
    label: "Exams", singular: "exam", titleKey: "name", endpoint: "exams", extraJson: true, hasStatusFilter: true,
    columns: [{ key: "name", label: "Name" }, { key: "category", label: "Category" }, { key: "conductedBy", label: "Conducted by" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "name", label: "Name" }, { key: "slug", label: "URL slug" }, { key: "fullName", label: "Full name" }, { key: "shortName", label: "Short name" },
      { key: "type", label: "Type" }, { key: "category", label: "Category" }, { key: "conductedBy", label: "Conducted by" }, { key: "officialWebsite", label: "Official website" },
      { key: "examMode", label: "Mode" }, { key: "duration", label: "Duration" }, { key: "totalMarks", label: "Total marks", type: "number" },
      { key: "totalQuestions", label: "Questions", type: "number" }, status, schedule,
      { key: "description", label: "Description", type: "textarea", wide: true, rows: 8 },
    ],
  },
  blogs: {
    label: "Blogs", singular: "blog post", titleKey: "title", endpoint: "blogs", hasStatusFilter: true,
    columns: [{ key: "title", label: "Title" }, { key: "category", label: "Category" }, { key: "views", label: "Views" }, { key: "publishAt", label: "Scheduled", kind: "date" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "title", label: "Title", wide: true }, { key: "slug", label: "URL slug" }, { key: "author", label: "Author" }, { key: "category", label: "Category" },
      { key: "readTime", label: "Read time" }, { key: "coverUrl", label: "Cover image", type: "image" }, status, schedule,
      { key: "excerpt", label: "Excerpt", type: "textarea", wide: true, rows: 3 },
      { key: "content", label: "Content (HTML)", type: "textarea", wide: true, rows: 18, imageButton: true, hint: "Shown on the site as written. Use \"Insert image\" to add a picture from your library." },
      j("tags", "Tags"), ...seo, j("seo_keywords", "SEO keywords"),
    ],
  },
  blocks: {
    label: "Site sections", singular: "section", titleKey: "title", endpoint: "blocks", hardDelete: true, hasStatusFilter: true,
    blurb: "Homepage hero slides, banners, testimonials, announcements, videos, partner logos and more. The website reads these by type and order.",
    newDefaults: { status: "published", type: "hero", sortOrder: 0 },
    columns: [{ key: "type", label: "Type" }, { key: "title", label: "Title" }, { key: "sortOrder", label: "Order" }, { key: "endsAt", label: "Ends", kind: "date" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "type", label: "Type", type: "select", options: BLOCK_TYPES, defaultValue: "hero" }, { key: "sortOrder", label: "Order (small number first)", type: "number" },
      { key: "title", label: "Title", wide: true }, { key: "subtitle", label: "Subtitle", wide: true },
      { key: "imageUrl", label: "Image", type: "image" }, { key: "linkUrl", label: "Link" }, { key: "linkLabel", label: "Button text" }, status,
      { key: "startsAt", label: "Show from", type: "datetime" }, { key: "endsAt", label: "Hide after", type: "datetime" },
      { key: "body", label: "Text", type: "textarea", wide: true, rows: 5 }, { key: "extra", label: "Extra details (JSON)", type: "json", wide: true, hint: 'video: put the YouTube link in "Link". video_section: Title = heading ("|" starts a new line), Subtitle = small line above it, Text = paragraph, and here {"pills": ["Free counselling"]}. page_content: Title = page path (e.g. /courses/btech), Text = intro, here {"faqs": [{"question": "", "answer": ""}]}.' },
    ],
  },
  "listing-pages": {
    label: "Listing pages", singular: "listing page", titleKey: "title", endpoint: "listing-pages", hasStatusFilter: true,
    blurb: "Create SEO pages like \"Best MBA colleges in Gurugram\". Pick filters, pin colleges, write the intro and FAQs. The page is live at /best/your-slug on the site.",
    newDefaults: { status: "draft", sortBy: "featured", maxItems: 30 },
    columns: [{ key: "title", label: "Title" }, { key: "slug", label: "Slug" }, { key: "maxItems", label: "Max colleges" }, { key: "status", label: "Status", kind: "status" }],
    fields: [
      { key: "title", label: "Title", wide: true }, { key: "slug", label: "URL slug", hint: "Live at /best/<slug>" }, { key: "h1", label: "Page heading (H1)" },
      { key: "sortBy", label: "Sort colleges by", type: "select", options: SORTS, defaultValue: "featured" }, { key: "maxItems", label: "Show up to", type: "number" }, status,
      { key: "noindex", label: "Hide from Google (noindex)", type: "bool" },
      { key: "filters", label: "Which colleges to list", type: "filters", wide: true },
      { key: "pinnedIds", label: "Pinned colleges (shown first)", type: "colleges", wide: true },
      { key: "intro", label: "Intro (above the list)", type: "textarea", wide: true, rows: 5 },
      { key: "body", label: "Long content (below the list, HTML)", type: "textarea", wide: true, rows: 14, imageButton: true },
      { key: "faqs", label: "FAQs (JSON: [{\"question\":\"\",\"answer\":\"\"}])", type: "json", wide: true }, ...seo,
    ],
  },
  redirects: {
    label: "Redirects", singular: "redirect", titleKey: "fromPath", endpoint: "redirects", hardDelete: true,
    blurb: "Send an old URL to a new one. The website checks this list.",
    newDefaults: { code: 301, isActive: true },
    columns: [{ key: "fromPath", label: "From" }, { key: "toPath", label: "To" }, { key: "code", label: "Code" }, { key: "hits", label: "Hits" }, { key: "isActive", label: "On", kind: "bool" }],
    fields: [
      { key: "fromPath", label: "From (path, e.g. /old-page)" }, { key: "toPath", label: "To (path or https:// URL)" },
      { key: "code", label: "Type", type: "select", options: ["301", "302", "307", "308"], defaultValue: "301", hint: "301 = permanent (keeps Google rankings). 302 = temporary." }, { key: "isActive", label: "Active", type: "bool" },
    ],
  },
  "page-seo": {
    label: "Page SEO", singular: "page", titleKey: "path", endpoint: "page-seo", hardDelete: true,
    blurb: "Override the title and description Google sees for any page of the site, by path (for example / or /about).",
    columns: [{ key: "path", label: "Path" }, { key: "title", label: "Title" }, { key: "noindex", label: "Hidden", kind: "bool" }],
    fields: [{ key: "path", label: "Path (e.g. /about)" }, { key: "title", label: "Title", wide: true }, { key: "description", label: "Description", type: "textarea", wide: true, rows: 3 }, { key: "ogImage", label: "Share image", type: "image" }, { key: "noindex", label: "Hide from Google (noindex)", type: "bool" }],
  },
}
