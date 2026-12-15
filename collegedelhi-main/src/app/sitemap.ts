import { MetadataRoute } from "next"
import { BACKEND_URL, backendFetch } from "@/lib/backend"
import { getRedirects } from "@/lib/redirect"
import { courses as staticCourses } from "@/data/courses"
import { getAllCutoffParams } from "@/data/cutoffs"
import { SITE_URL } from "@/lib/site"
import { ROADMAPS } from "@/data/roadmaps"
import { getListingPageSlugs } from "@/lib/cms"
import { isDuplicateCollege } from "@/lib/collegeLink"
import { isThinCourse } from "@/lib/courseDepth"
import { listGuides } from "@/lib/editorial"

const BASE_URL = SITE_URL

// Use real content dates — update these only when content actually changes
const CONTENT_DATE = new Date("2026-06-22")
const STATIC_DATE  = new Date("2026-06-11")

// Built on request from the database (reads are cached), so published content appears without a rebuild.
export const dynamic = "force-dynamic"

const CONFIG_REDIRECTS = ["/top-colleges-in-delhi", "/top-engineering-colleges-delhi", "/top-10-engineering-colleges-in-delhi", "/best-mba-colleges-delhi",
  "/top-10-mba-colleges-in-delhi", "/top-10-medical-colleges-in-delhi", "/fms-vs-iift", "/engineering-admission-delhi-without-jee"]

async function records(resource: "colleges" | "blogs" | "exams" | "courses"): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = []
  for (let page = 1; page <= 100; page++) {
    const res = await backendFetch(`${BACKEND_URL}/${resource}?limit=200&page=${page}`, { next: { revalidate: 3600 } })
    if (!res.ok) throw new Error(`sitemap: ${resource} unavailable`)   // better a retry by Google than a half-empty map
    const { data, totalPages } = await res.json()
    for (const r of data as { slug: string; updatedAt?: string }[])
      if (!r.slug.includes("test") && !(resource === "colleges" && isDuplicateCollege(r.slug))
        && !(resource === "courses" && isThinCourse({ ...staticCourses.find((c) => c.slug === r.slug), ...r }))) out.push({ url: `${BASE_URL}/${resource === "blogs" ? "blog" : resource}/${r.slug}`, lastModified: r.updatedAt ? new Date(r.updatedAt) : CONTENT_DATE })
    if (page >= (totalPages ?? 1)) break
  }
  return out
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL,                               lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/blog`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/exams`,                    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/courses`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/ai-finder`,                lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/compare`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/counselling`,              lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/predictor`,                lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/roi-calculator`,           lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/guides`,                                   lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/directory`,                                lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/roadmap`,                                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/college-finder`,                           lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/admission-predictor`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/course-finder`,                            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/best-placement-colleges`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/top-ranked-colleges`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/naac-accredited-colleges`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/government-private-colleges`,              lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/scholarships`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/news`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/qa`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/cutoffs`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/nirf-insights`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/privacy`,                  lastModified: new Date("2025-01-01") },
    { url: `${BASE_URL}/terms`,                    lastModified: new Date("2025-01-01") },
  ]

  // Everything published in the database, with its real last-change date
  const [collegePages, blogPages, examPages, courseRows] = await Promise.all([
    records("colleges"), records("blogs"), records("exams"), records("courses"),
  ])
  const known = new Set(courseRows.map(r => r.url))
  // Blog posts written as repo guides (src/content/blog) and not yet in the database
  const blogUrls = new Set(blogPages.map(r => r.url))
  const fileBlogPages = (await listGuides("blog"))
    .map(({ slug, guide }) => ({ url: `${BASE_URL}/blog/${slug}`, lastModified: new Date(guide.lastChecked) }))
    .filter(r => !blogUrls.has(r.url))
  const coursePages = [
    ...courseRows,
    ...staticCourses.filter(c => !isThinCourse(c)).map(c => ({ url: `${BASE_URL}/courses/${c.slug}`, lastModified: CONTENT_DATE })).filter(r => !known.has(r.url)),
  ]

  // Delhi SEO landing pages
  const seoPages: MetadataRoute.Sitemap = [
    // Stream guides
    { url: `${BASE_URL}/engineering-colleges-delhi`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/medical-colleges-delhi`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/law-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/design-colleges-delhi`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/arts-colleges-delhi`,                         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/pharmacy-colleges-delhi`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bca-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bba-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bsc-it-colleges-delhi`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/architecture-colleges-delhi`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/government-colleges-delhi`,                   lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/science-colleges-delhi`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/commerce-colleges-delhi`,                     lastModified: CONTENT_DATE },
    // Ranking pages
    { url: `${BASE_URL}/naac-a-plus-colleges-delhi`,                  lastModified: CONTENT_DATE },
    // Placement guides
    { url: `${BASE_URL}/engineering-colleges-delhi-placement`,        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-delhi-placement`,                lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/top-placement-colleges-delhi`,                lastModified: CONTENT_DATE },
    // Fees
    { url: `${BASE_URL}/low-fees-engineering-colleges-delhi`,         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/low-fees-mba-colleges-delhi`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/low-fee-colleges-delhi`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-delhi-fees`,                         lastModified: CONTENT_DATE },
    // Hostel
    { url: `${BASE_URL}/colleges-in-delhi-with-hostel`,               lastModified: CONTENT_DATE },
    // Admission guides
    { url: `${BASE_URL}/mba-admission-delhi-without-cat`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/direct-admission-engineering-colleges-delhi`, lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/direct-admission-mba-colleges-delhi`,         lastModified: CONTENT_DATE },
    // Engineering deep-dives
    { url: `${BASE_URL}/btech-colleges-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/computer-engineering-colleges-delhi`,         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mechanical-engineering-colleges-delhi`,       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/private-engineering-colleges-delhi`,          lastModified: CONTENT_DATE },
    // MBA deep-dives
    { url: `${BASE_URL}/pgdm-colleges-delhi`,                         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/private-mba-colleges-delhi`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/cat-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/xat-colleges-delhi-ncr`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mat-colleges-delhi`,                          lastModified: CONTENT_DATE },
    // Medical
    { url: `${BASE_URL}/mbbs-colleges-delhi`,                         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/neet-colleges-delhi`,                         lastModified: CONTENT_DATE },
    // Entrance exam clusters
    { url: `${BASE_URL}/jee-colleges-delhi`,                          lastModified: CONTENT_DATE },
    // Area-specific — existing
    { url: `${BASE_URL}/colleges-south-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-north-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-east-delhi`,                         lastModified: CONTENT_DATE },
    // Area-specific — locality pages
    { url: `${BASE_URL}/colleges-dwarka-delhi`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-rohini-delhi`,                       lastModified: CONTENT_DATE },
    // Comparison pages
    { url: `${BASE_URL}/dtu-vs-nsut`,                                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/srcc-vs-hindu-college`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/fms-delhi-vs-mdi-gurgaon`,                   lastModified: CONTENT_DATE },
    // Admission calendar
    { url: `${BASE_URL}/delhi-college-admission-calendar-2026`,       lastModified: CONTENT_DATE },
    // Tools
    { url: `${BASE_URL}/delhi-college-fees-calculator`,               lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/delhi-college-placement-comparator`,          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/delhi-colleges-comparison-engineering-mba`,   lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/delhi-admission-deadline-tracker-2026`,       lastModified: CONTENT_DATE },
    // Scholarships
    { url: `${BASE_URL}/engineering-colleges-delhi-scholarship`,      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-delhi-scholarship`,              lastModified: CONTENT_DATE },
    // MBA specialisation pages
    { url: `${BASE_URL}/mba-in-banking-finance-delhi`,               lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-business-analytics-delhi`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-healthcare-management-delhi`,         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-digital-marketing-delhi`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-finance-delhi`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-hr-delhi`,                            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-information-technology-delhi`,        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-international-business-delhi`,        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-marketing-delhi`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-in-operations-delhi`,                    lastModified: CONTENT_DATE },
    // College-specific MBA pages
    { url: `${BASE_URL}/amity-university-mba-delhi`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/jamia-millia-islamia-mba-delhi`,             lastModified: CONTENT_DATE },
    // MBA comparison pages
    { url: `${BASE_URL}/fms-delhi-vs-iift-delhi`,                    lastModified: CONTENT_DATE },
    // New gap pages vs competitors
    { url: `${BASE_URL}/hotel-management-colleges-delhi`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/cuet-colleges-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/ba-colleges-delhi`,                          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mass-communication-colleges-delhi`,          lastModified: CONTENT_DATE },
    // Tier 2 gap pages vs competitors
    { url: `${BASE_URL}/journalism-colleges-delhi`,                  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/llb-colleges-delhi`,                         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bms-colleges-delhi`,                         lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/paramedical-colleges-delhi`,                 lastModified: CONTENT_DATE },
    // MBA format & mode pages
    { url: `${BASE_URL}/executive-mba-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/online-mba-delhi`,                           lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/part-time-mba-delhi`,                        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/government-mba-colleges-delhi`,              lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/ip-university-mba-delhi`,                    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-gurgaon`,                       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-greater-noida`,                 lastModified: CONTENT_DATE },
  ]

  // NCR location pages
  const ncrPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/engineering-colleges-noida`,    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/best-btech-colleges-in-noida`,  lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-colleges-noida`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-entrance-exams-delhi`,      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mba-cutoffs-delhi`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bca-colleges-noida`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bba-colleges-noida`,            lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-greater-noida`,        lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-janakpuri-delhi`,      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-pitampura-delhi`,      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-vasant-kunj-delhi`,    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/dtu-vs-iiit-delhi`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/miranda-house-vs-lsr`,          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-gurugram`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/cet-colleges-delhi`,            lastModified: CONTENT_DATE },
  ]

  // University-specific and high-traffic category pages
  const universityPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/du-colleges-delhi`,       lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/ipu-colleges-delhi`,      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/girls-colleges-delhi`,    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/bcom-colleges-delhi`,     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mtech-colleges-delhi`,    lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/nursing-colleges-delhi`,  lastModified: CONTENT_DATE },
  ]

  // Programmatic comparison pairs
  // Slugs must exist in delhiCollegesData.ts — the compare/[pair] route
  // resolves against it; wrong slugs ship 404s to Google via this sitemap.
  const comparisonPairs = [
    "dtu-delhi-vs-nsut-delhi",
    "iit-delhi-vs-dtu-delhi",
    "fms-delhi-vs-mdi-gurgaon-management-development-institute",
    "iiit-delhi-vs-nsut-delhi",
    "aiims-delhi-vs-maulana-azad-medical-college-delhi",
    "miranda-house-delhi-university-vs-lsr-delhi",
    "srcc-sri-ram-college-commerce-du-vs-hindu-college-delhi-university",
    "imt-ghaziabad-vs-bimtech-birla-institute-management-technology-noida",
    "fore-school-management-delhi-vs-lbsim-lal-bahadur-shastri-institute-management",
    "amity-university-noida-engineering-vs-bennett-university-delhi-engineering",
    "igdtuw-delhi-vs-nsut-delhi",
    "dms-iit-delhi-management-studies-vs-fms-delhi",
    "jmi-delhi-vs-dtu-delhi",
  ]
  const comparisonPages: MetadataRoute.Sitemap = comparisonPairs.map(pair => ({
    url: `${BASE_URL}/compare/${pair}`,
    lastModified: CONTENT_DATE,
  }))

  // Competitive gap pages and new pages
  const newPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/pgdm-vs-mba-delhi`,         lastModified: STATIC_DATE },
    { url: `${BASE_URL}/colleges-in-delhi`,          lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/colleges-delhi-ncr`,         lastModified: new Date("2026-07-09") },
    { url: `${BASE_URL}/best-colleges-in-delhi`,     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/about`,                      lastModified: STATIC_DATE },
    { url: `${BASE_URL}/editorial-policy`,           lastModified: STATIC_DATE },
  ]

  // Previously orphaned pages — routes that existed without a sitemap entry
  const orphanPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/dtu-delhi`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/iit-delhi`,                      lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/fms-vs-imi-delhi`,               lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/imi-delhi-vs-fore`,              lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/imi-delhi-vs-lbsim`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/imt-vs-bimtech`,                 lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/jims-vs-ndim`,                   lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mait-vs-msit`,                   lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mdi-vs-imi`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/mdi-vs-imt`,                     lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/nsut-vs-iiit-delhi`,             lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/iit-delhi-vs-dtu`,               lastModified: CONTENT_DATE },
    { url: `${BASE_URL}/alumni`,                         lastModified: STATIC_DATE },
    { url: `${BASE_URL}/ask`,                            lastModified: STATIC_DATE },
    { url: `${BASE_URL}/disclaimer`,                     lastModified: STATIC_DATE },
  ]

  // Cutoff pages — exam hubs plus every college trend page from the static data
  const cutoffParams = getAllCutoffParams()
  const cutoffExamPages: MetadataRoute.Sitemap = [...new Set(cutoffParams.map(p => p.exam))].map(exam => ({
    url: `${BASE_URL}/cutoffs/${encodeURIComponent(exam)}`,
    lastModified: CONTENT_DATE,
  }))
  const cutoffCollegePages: MetadataRoute.Sitemap = cutoffParams.map(p => ({
    url: `${BASE_URL}/cutoffs/${encodeURIComponent(p.exam)}/${p.college}`,
    lastModified: CONTENT_DATE,
  }))

  // Listing pages built in the admin panel; pages marked noindex are left out
  const listingPages: MetadataRoute.Sitemap = (await getListingPageSlugs())
    .filter(p => !p.noindex)
    .map(p => ({ url: `${BASE_URL}/best/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : CONTENT_DATE }))

  const roadmapPages: MetadataRoute.Sitemap = ROADMAPS.map(r => ({ url: `${BASE_URL}/roadmap/${r.slug}`, lastModified: CONTENT_DATE }))

  const all = [...staticPages, ...roadmapPages, ...seoPages, ...ncrPages, ...universityPages, ...newPages, ...orphanPages, ...comparisonPages, ...cutoffExamPages, ...cutoffCollegePages, ...collegePages, ...listingPages, ...blogPages, ...fileBlogPages, ...examPages, ...coursePages]

  // Leave out anything that redirects (admin rules and next.config) and never list a URL twice
  const moved = new Set([...(await getRedirects()).map(r => r.from), ...CONFIG_REDIRECTS])
  const seen = new Set<string>()
  return all.filter(({ url }) => {
    const path = url.slice(BASE_URL.length) || "/"
    if (moved.has(path) || seen.has(url)) return false
    seen.add(url)
    return true
  })
}
