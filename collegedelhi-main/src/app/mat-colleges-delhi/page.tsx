import { staticMetadata } from "@/lib/pageMeta"
import ExamCollegesPage from "@/components/seo/ExamCollegesPage"

export const revalidate = 300

export const generateMetadata = staticMetadata({
  title: "MAT Colleges in Delhi NCR 2026: MBA List, Fees, Packages",
  description: "MBA and PGDM colleges in Delhi NCR that accept MAT scores, with fees, average packages and other exams accepted. Updated from each college's record.",
  path: "/mat-colleges-delhi",
  keywords: ["mat colleges in delhi", "mat accepting colleges delhi ncr", "mba colleges accepting mat delhi", "mba without cat delhi mat"],
})

export default function Page() {
  return (
    <ExamCollegesPage
      exam="MAT"
      path="/mat-colleges-delhi"
      heading="Colleges Accepting MAT in Delhi NCR"
      about="MAT (Management Aptitude Test) is conducted by the All India Management Association (AIMA) several times a year, which makes it a common route to MBA admission without CAT."
    />
  )
}
