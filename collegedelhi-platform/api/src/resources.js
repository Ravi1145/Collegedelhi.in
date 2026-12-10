// Table definitions + serializers. Public output preserves the legacy Pune/Delhi JSON shape (`_id`, camelCase for courses/exams)
// and never includes private columns.
import { z } from "zod"

const J = "json"
// col: [dbColumn, apiName?, kind?]   kind: "json" | "int" | "num" | "bool" | "date"
export const col = (db, api = db, kind, dflt) => ({ db, api, kind, dflt })

export const RESOURCES = {
  colleges: {
    table: "colleges",
    statusCol: "status", publicStatus: "published",
    slugHistory: "college",
    searchCols: ["name", "short_name", "city", "location"],
    orderPublic: "is_featured desc, nirf_rank is null, nirf_rank asc, name asc",
    cols: [
      col("slug"), col("name"), col("short_name"), col("established", "established", "int"), col("type"), col("stream"), col("city"),
      col("location"), col("affiliation"), col("campus_area"), col("total_students", "total_students", "int"),
      col("faculty_count", "faculty_count", "int"), col("student_faculty_ratio"), col("fees_min", "fees_min", "int"),
      col("fees_max", "fees_max", "int"), col("avg_placement", "avg_placement", "num"), col("highest_pkg", "highest_pkg", "num"),
      col("rating", "rating", "num"), col("review_count", "review_count", "int"), col("is_featured", "isFeatured", "bool"),
      col("logo_url", "logo_base64"), col("image_url", "image_filename"), col("about"), col("naac_grade"),
      col("nirf_rank", "nirf_rank", "int"), col("placement_year"), col("website"), col("phone"), col("email"), col("address"),
      col("meta_title"), col("meta_desc"), col("publish_at", "publishAt", "date"),
      ...["highlights", "quick_info", "specializations", "entrance_exams", "top_recruiters", "courses_fees", "admission_process",
        "placement_stats", "placement_by_sector", "cutoffs", "rankings", "scholarships", "facilities", "hostel_info", "faqs"]
        .map((c) => col(c, c, J)),
      col("status"),
    ],
    extra: (o, r) => { o.avg_rating = Number(r.rating); o.total_reviews = r.review_count; o.entrance_exams_accepted = r.entrance_exams; o.logo_filename = r.logo_url ? "logo" : "" },
  },
  courses: {
    table: "courses",
    statusCol: "status", publicStatus: "published", slugHistory: "course",
    searchCols: ["name", "full_name", "stream"],
    orderPublic: "name asc",
    cols: [col("slug"), col("name"), col("full_name", "fullName"), col("short_name", "shortName"), col("level"), col("stream"), col("mode"),
      col("duration"), col("description"), col("meta_title"), col("meta_desc"), col("image_url", "image_filename"), col("status"), col("publish_at", "publishAt", "date")],
    dataCol: "data",
    approval: { col: "approval", api: "approvalStatus" },
  },
  exams: {
    table: "exams",
    statusCol: "status", publicStatus: "published", slugHistory: "exam",
    searchCols: ["name", "full_name", "category"],
    orderPublic: "name asc",
    cols: [col("slug"), col("name"), col("full_name", "fullName"), col("short_name", "shortName"), col("type"), col("category"),
      col("conducted_by", "conductedBy"), col("official_website", "officialWebsite"), col("description"), col("exam_mode", "examMode"),
      col("duration"), col("total_marks", "totalMarks", "int"), col("total_questions", "totalQuestions", "int"), col("status"), col("publish_at", "publishAt", "date")],
    dataCol: "data",
    approval: { col: "approval", api: "approvalStatus" },
  },
  blogs: {
    table: "blogs",
    statusCol: "status", publicStatus: "published", slugHistory: "blog",
    searchCols: ["title", "excerpt", "category"],
    orderPublic: "published_at is null, published_at desc, created_at desc",
    cols: [col("slug"), col("title"), col("excerpt"), col("content"), col("author"), col("category"), col("tags", "tags", J),
      col("read_time", "readTime"), col("cover_url", "coverUrl"), col("publish_at", "publishAt", "date"), col("meta_title"), col("meta_desc"), col("seo_keywords", "seo_keywords", J), col("views", "views", "int"),
      col("status"), col("published_at", "publishedAt", "date")],
    extra: (o, r) => { o.approvalStatus = r.status === "published" ? "approved" : "pending" },
  },
}

// Moderated submissions. `private` columns never leave the admin API.
export const SUBMISSIONS = {
  qna: {
    table: "qna", approvalCol: "approval",
    private: ["asked_by_email"],
    cols: [col("question"), col("answer"), col("asked_by", "askedBy"), col("asked_by_email", "askedByEmail"), col("is_alumni", "isAlumni", "bool"),
      col("batch"), col("verified", "verified", "bool"), col("college_slug", "collegeSlug"), col("college"), col("stream"), col("tags", "tags", J),
      col("helpful", "helpful", "int"), col("answered_by", "answeredBy"), col("answered_at", "answeredAt", "date")],
    publicWrite: z.object({
      question: z.string().trim().min(10).max(500),
      askedBy: z.string().trim().min(1).max(80),
      askedByEmail: z.string().trim().email().max(120).or(z.literal("")).default(""),
      college: z.string().trim().max(160).optional().default(""),
      collegeSlug: z.string().trim().max(160).optional().default(""),
      stream: z.string().trim().max(60).optional().default(""),
    }).strict(),
  },
  reviews: {
    table: "reviews", approvalCol: "approval",
    private: ["user_email"],
    cols: [col("college_id", "collegeId"), col("college_slug", "collegeSlug"), col("college_name", "collegeName"), col("user_name", "userName"),
      col("user_email", "userEmail"), col("rating", "rating", "int"), col("title"), col("comment"), col("pros", "pros", J), col("cons", "cons", J),
      col("course"), col("year")],
    publicWrite: z.object({
      collegeSlug: z.string().trim().min(1).max(160),
      userName: z.string().trim().min(1).max(80),
      userEmail: z.string().trim().email().max(120).or(z.literal("")).default(""),
      rating: z.number().int().min(1).max(5),
      title: z.string().trim().max(160).optional().default(""),
      comment: z.string().trim().min(10).max(2000),
      pros: z.array(z.string().max(200)).max(10).optional().default([]),
      cons: z.array(z.string().max(200)).max(10).optional().default([]),
      course: z.string().trim().max(120).optional().default(""),
      year: z.string().trim().max(20).optional().default(""),
    }).strict(),
  },
  alumni: {
    table: "alumni", approvalCol: "approval",
    private: ["email"],
    cols: [col("name"), col("email"), col("college_id", "collegeId"), col("college_name", "collegeName"), col("graduation_year", "graduationYear", "int"),
      col("job_role", "currentRole"), col("company"), col("location"), col("message")],
    publicWrite: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120).or(z.literal("")).default(""),
      collegeName: z.string().trim().max(160).optional().default(""),
      graduationYear: z.number().int().min(1980).max(2035).optional(),
      currentRole: z.string().trim().max(120).optional().default(""),
      company: z.string().trim().max(120).optional().default(""),
      location: z.string().trim().max(120).optional().default(""),
      message: z.string().trim().max(1000).optional().default(""),
    }).strict(),
  },
}

const coerce = (v, kind) => {
  if (v === undefined) return undefined
  if (v === null || v === "") return kind === "json" ? null : kind ? null : ""
  if (kind === "int") return Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : null
  if (kind === "num") return Number.isFinite(Number(v)) ? Number(v) : null
  if (kind === "bool") return v === true || v === "true"
  if (kind === "json") return typeof v === "string" ? JSON.parse(v) : v
  if (kind === "date") { const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d }
  return v
}

// API object → { dbColumn: value } for INSERT/UPDATE.
export function toDb(def, body) {
  const out = {}
  const known = new Set()
  for (const c of def.cols) {
    known.add(c.api)
    if (!(c.api in body)) continue
    let v = coerce(body[c.api], c.kind)
    if (c.kind === "json" && v === null) v = c.dflt !== undefined ? c.dflt : c.db === "hostel_info" ? {} : []
    if (v === null && !c.kind) v = ""
    if (v !== undefined) out[c.db] = c.kind === "json" ? JSON.stringify(v) : v
  }
  if (def.dataCol) {
    const data = {}
    for (const [k, v] of Object.entries(body)) {
      if (known.has(k) || ["_id", "id", "__v", "createdAt", "updatedAt", "createdBy", "approvalStatus"].includes(k)) continue
      data[k] = v
    }
    out[def.dataCol] = JSON.stringify(data)
  }
  if (def.approval && body.approvalStatus) out[def.approval.col] = body.approvalStatus
  return out
}

// JSON lives in LONGTEXT columns, so it is parsed here; empty/invalid values fall back to a sane default.
export const parseJson = (v, dflt) => { if (v == null || v === "") return dflt; if (typeof v !== "string") return v; try { return JSON.parse(v) } catch { return dflt } }
function readCol(c, v) {
  if (c.kind === "json") return parseJson(v, c.dflt !== undefined ? c.dflt : c.db === "hostel_info" ? {} : [])
  if (c.kind === "bool") return !!Number(v)
  if (c.kind === "num") return v == null ? null : Number(v)
  if (c.kind === "int" || c.kind === "date") return v ?? null
  return v ?? ""
}

export function fromDb(def, r, { includePrivate = false } = {}) {
  const o = { _id: r.id }
  if (def.dataCol) Object.assign(o, parseJson(r[def.dataCol], {}))
  for (const c of def.cols) {
    if (!includePrivate && def.private?.includes(c.db)) continue
    o[c.api] = readCol(c, r[c.db])
  }
  if (def.approval) o[def.approval.api] = r[def.approval.col]
  if (def.approvalCol) o.approvalStatus = r[def.approvalCol]
  def.extra?.(o, r)
  o.createdAt = r.created_at
  o.updatedAt = r.updated_at
  return o
}
