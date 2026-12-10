import type { Metadata } from "next"
import { Plus_Jakarta_Sans, DM_Sans } from "next/font/google"
import "./globals.css"
import Header from "@/components/layout/Header"
import { getNavMenu } from "@/lib/navMenu"
import Footer from "@/components/layout/Footer"
import AIChatWidget from "@/components/ai/AIChatWidget"
import { CompareFloatingBar } from "@/components/ui/CompareButton"
import LeadWidgets from "@/components/leads/LeadWidgets"
import LeadBar from "@/components/leads/LeadBar"
import { SITE_URL } from "@/lib/site"

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: true,
})

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Best Colleges in Delhi 2026 | CollegeDelhi - AI-Powered Discovery",
    template: "%s",
  },
  description: "India's AI-powered college discovery portal for Delhi. Find and compare engineering, MBA, medical, and arts colleges in Delhi with real fees, placements, NAAC grades, and student reviews.",
  keywords: [
    "colleges in Delhi",
    "colleges in Delhi 2026",
    "best college in Delhi",
    "best college in Delhi 2026",
    "best colleges in Delhi 2026",
    "top colleges in Delhi 2026",
    "engineering colleges Delhi",
    "engineering colleges in Delhi 2026",
    "best engineering college in Delhi 2026",
    "mba colleges Delhi",
    "best mba colleges in Delhi 2026",
    "medical colleges Delhi 2026",
    "arts colleges in Delhi 2026",
    "bca colleges in Delhi 2026",
    "bba colleges in Delhi 2026",
    "naac a+ colleges in Delhi 2026",
    "nirf ranked colleges Delhi 2026",
    "college admission Delhi 2026",
    "du colleges Delhi 2026",
    "delhi university colleges",
    "ip university affiliated colleges 2026",
    "government colleges in Delhi 2026",
    "private colleges in Delhi 2026",
    "top 10 colleges in Delhi 2026",
    "colleges in Delhi with fees 2026",
    "low fee colleges Delhi 2026",
    "DTU Delhi admission 2026",
    "NSUT Delhi admission 2026",
    "AIIMS Delhi admission 2026",
    "FMS Delhi MBA admission",
  ],
  authors: [{ name: "CollegeDelhi Editorial Team" }],
  creator: "CollegeDelhi",
  publisher: "CollegeDelhi",
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "CollegeDelhi",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CollegeDelhi - Best Colleges in Delhi 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@CollegeDelhi",
    images: ["/og-image.png"],
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const navMenu = await getNavMenu()
  return (
    <html lang="en-IN" className={`${plusJakarta.variable} ${dmSans.variable} h-full antialiased`}>
      <head>
        <meta name="geo.region" content="IN-DL" />
        <meta name="geo.placename" content="Delhi" />
        <meta name="geo.position" content="28.6139;77.2090" />
        <meta name="ICBM" content="28.6139, 77.2090" />
        <link rel="llms" href="/llms.txt" />
        {/* Organization schema — tells Google/AI who CollegeDelhi is */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "CollegeDelhi",
          "url": SITE_URL,
          "logo": `${SITE_URL}/icons/icon-512.png`,
          "description": "India's AI-powered college discovery portal for Delhi NCR. Compare engineering, MBA, medical, law, arts, and BCA colleges in Delhi NCR by fees, NAAC grades, NIRF rankings, and placement data.",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Connaught Place",
            "addressLocality": "New Delhi",
            "addressRegion": "Delhi",
            "postalCode": "110001",
            "addressCountry": "IN"
          },
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+91-77538-31118",
            "contactType": "customer support",
            "email": "support@collegedelhi.in",
            "availableLanguage": ["English", "Hindi"]
          },
          "sameAs": [
            "https://www.facebook.com/collegedelhi",
            "https://www.instagram.com/collegedelhi",
            "https://www.youtube.com/@collegedelhi",
            "https://www.linkedin.com/company/collegedelhi"
          ],
          "areaServed": {
            "@type": "City",
            "name": "Delhi",
            "sameAs": "https://www.wikidata.org/wiki/Q1353"
          }
        }) }} />
        {/* WebSite schema with SearchAction — enables Google Sitelinks Search Box */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "CollegeDelhi",
          "url": SITE_URL,
          "description": "Find and compare the best colleges in Delhi 2026 — engineering, MBA, medical, law, arts, BCA. Real fees, NAAC grades, NIRF rankings, cutoffs, and placements.",
          "publisher": {
            "@type": "Organization",
            "name": "CollegeDelhi"
          },
          "potentialAction": {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": `${SITE_URL}/colleges?search={search_term_string}`
            },
            "query-input": "required name=search_term_string"
          },
          "inLanguage": "en-IN"
        }) }} />
      </head>
      <body className="min-h-full flex flex-col font-dm-sans bg-white">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-700 text-white px-4 py-2 rounded z-50 font-semibold text-sm">
          Skip to main content
        </a>
        <LeadBar />
        <Header menu={navMenu} />
        <main id="main-content" className="flex-1 pt-[calc(3.5rem+var(--leadbar-h,0px))] lg:pt-[calc(6rem+var(--leadbar-h,0px))]">
          {children}
        </main>
        <Footer />
        <AIChatWidget />
        <CompareFloatingBar />
        <LeadWidgets />
      </body>
    </html>
  )
}
