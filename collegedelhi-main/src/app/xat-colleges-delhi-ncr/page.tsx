import { staticMetadata } from "@/lib/pageMeta"
import ExamCollegesPage from "@/components/seo/ExamCollegesPage"

export const revalidate = 300

export const generateMetadata = staticMetadata({
  title: "XAT Colleges in Delhi NCR 2026: MBA & PGDM List, Fees",
  description: "MBA and PGDM colleges in Delhi NCR that accept XAT, with fees, average packages and other exams accepted. Updated from each college's record.",
  path: "/xat-colleges-delhi-ncr",
  keywords: ["xat colleges in delhi ncr", "xat accepting colleges delhi", "colleges accepting xat score", "mba colleges delhi xat"],
})

export default function Page() {
  return (
    <ExamCollegesPage
      exam="XAT"
      path="/xat-colleges-delhi-ncr"
      heading="Colleges Accepting XAT in Delhi NCR"
      about="XAT (Xavier Aptitude Test) is conducted by XLRI Jamshedpur and is accepted by many MBA and PGDM programmes outside the XLRI group."
      examPage="/exams/xat"
    />
  )
}
