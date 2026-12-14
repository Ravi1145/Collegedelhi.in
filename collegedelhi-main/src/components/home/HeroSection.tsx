"use client"

import { admissionYear } from "@/lib/text"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Sparkles, Search, ArrowRight, CheckCircle2,
  Building2, Users, BookOpen, Headphones,
} from "lucide-react"

const BG_IMAGES = [
  "/hero-students.webp",
  "/hero-college-1.webp",
  "/hero-college-2.webp",
]

const STATS = [
  { icon: Building2,  value: "25+",  label: "Colleges"          },
  { icon: BookOpen,   value: "50+",  label: "Courses"           },
  { icon: Users,      value: "130+", label: "Delhi Guides"      },
  { icon: Headphones, value: "100%", label: "Admission Support" },
]

const QUICK_LINKS = [
  { label: "Compare Colleges",  href: "/compare"   },
  { label: "Explore Courses",   href: "/courses"   },
  { label: "Check Cutoffs",     href: "/cutoffs"   },
  { label: "Predict My College", href: "/predictor" },
]

const TRUST = ["100% Free Guidance", "Delhi NCR Specialists", "Fees & Cutoffs in One Place"]

// Layout follows College Pune: copy on the left ~62%, photo clear on the right, stats under the copy.
// The H1 stays a plain element so it is in the server HTML (no JS needed for crawlers or first paint).
export default function HeroSection() {
  const [query, setQuery] = useState("")
  const [bgIndex, setBgIndex] = useState(0)
  const router = useRouter()

  useEffect(() => {
    const timer = setInterval(() => setBgIndex((i) => (i + 1) % BG_IMAGES.length), 5000)
    return () => clearInterval(timer)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) router.push(`/colleges?search=${encodeURIComponent(q)}`)
  }

  return (
    <section className="relative overflow-hidden min-h-[447px] sm:min-h-[460px] lg:min-h-[439px] flex items-center">

      {/* Background photos (cross-fade) */}
      <div className="absolute inset-0">
        {BG_IMAGES.map((src, i) => (
          <div
            key={src}
            className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
            style={{
              opacity: i === bgIndex ? 1 : 0,
              backgroundImage: `url(${src})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              zIndex: 0,
            }}
          />
        ))}
        {/* Below lg the copy spans the full width over the photo: flat navy scrim */}
        <div className="absolute inset-0 bg-[rgba(7,27,59,0.82)] lg:bg-transparent" style={{ zIndex: 1 }} />
        {/* lg+: heavy on the left where the copy sits, clearing to the right */}
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(7,27,59,0.92) 0%, rgba(7,27,59,0.82) 30%, rgba(7,27,59,0.45) 58%, rgba(7,27,59,0.12) 80%, rgba(7,27,59,0.04) 100%)",
            zIndex: 1,
          }}
        />
      </div>

      {/* Solid navy base (shows if the photos fail) */}
      <div
        className="absolute inset-0 -z-10"
        style={{ background: "linear-gradient(135deg, #0A1628 0%, #071B3B 55%, #0a1f40 100%)" }}
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" style={{ zIndex: 10 }}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,62%)_1fr] gap-4 items-center">
          <div className="pt-2 pb-4 lg:pt-6 lg:pb-8">

            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold mb-3"
              style={{ border: "1.5px solid color-mix(in srgb, var(--color-accent) 60%, transparent)", color: "var(--color-accent)" }}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              India&apos;s AI-Powered College Portal {admissionYear()}
            </div>

            <h1
              className="font-extrabold leading-[1.05] tracking-tight mb-1"
              style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.6rem)" }}
            >
              <span className="text-accent">Best Colleges in Delhi</span>{" "}
              <span className="text-white">{admissionYear()}</span>
            </h1>

            <p
              className="text-white font-extrabold leading-[1.1] tracking-tight mb-6 sm:mb-8 lg:mb-10"
              style={{ fontSize: "clamp(1.35rem, 2.6vw, 2.2rem)" }}
            >
              Find the Right <span className="text-accent">Career. Go Further.</span>
            </p>

            <nav aria-label="What you can do here" className="flex flex-wrap items-center gap-x-4 sm:gap-x-3 gap-y-1 mb-6 sm:mb-7 text-sm">
              {QUICK_LINKS.map(({ label, href }, i) => (
                <span key={label} className="flex items-center gap-x-3">
                  <Link href={href} className="text-white/90 hover:text-accent transition-colors">{label}</Link>
                  {i < QUICK_LINKS.length - 1 && (
                    <span aria-hidden className="hidden sm:inline text-white/25">|</span>
                  )}
                </span>
              ))}
            </nav>

            <form onSubmit={handleSearch} className="mb-3 relative">
              <div className="flex items-center bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.28)" }}>
                <Search className="ml-3 sm:ml-4 w-4 h-4 sm:w-5 sm:h-5 shrink-0" style={{ color: "#9CA3AF" }} />
                <input
                  type="text"
                  name="q"
                  aria-label="Search colleges in Delhi"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search colleges, exams, guides (DTU, CAT, cutoffs...)"
                  className="flex-1 min-w-0 px-2 sm:px-3 py-3 sm:py-[14px] text-gray-900 text-sm outline-none placeholder:text-gray-400 bg-transparent"
                />
                <button
                  type="submit"
                  className="shrink-0 flex items-center gap-1.5 font-bold text-white bg-accent px-4 sm:px-6 py-3 sm:py-[14px] text-sm transition-opacity hover:opacity-90"
                >
                  Search
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden />
                </button>
              </div>
            </form>

            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm" style={{ color: "rgba(74,222,128,0.9)" }}>
              {TRUST.map((claim) => (
                <li key={claim} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden />
                  {claim}
                </li>
              ))}
            </ul>

            <div
              className="hidden lg:block rounded-2xl mt-7 w-fit"
              style={{
                backgroundColor: "rgba(7,27,59,0.88)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.10)",
                padding: "14px 24px",
              }}
            >
              <div className="flex items-center">
                {STATS.map(({ icon: Icon, value, label }, i) => (
                  <div key={label} className="flex items-center">
                    {i > 0 && <span aria-hidden className="mx-5 h-8 w-px" style={{ backgroundColor: "rgba(255,255,255,0.14)" }} />}
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-6 h-6 shrink-0" style={{ color: "rgba(255,255,255,0.42)" }} />
                      <div>
                        <p className="font-extrabold text-lg leading-none text-accent">{value}</p>
                        <p className="leading-tight mt-1" style={{ color: "rgba(178,200,228,0.82)", fontSize: "0.7rem" }}>{label}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
