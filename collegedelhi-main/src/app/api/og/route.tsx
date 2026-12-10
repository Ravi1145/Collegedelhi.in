import { ImageResponse } from "next/og"
import { NextRequest } from "next/server"
import { readFile } from "fs/promises"
import path from "path"
import { getAllColleges } from "@/lib/db"
import { GUIDE_INDEX } from "@/data/guideIndex"

export const runtime = "nodejs"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const title    = searchParams.get("title")    || "Best Colleges in Delhi 2026"
  const sub      = searchParams.get("sub")      || "Rankings | Fees | Placements | AI-Powered"
  const category = searchParams.get("category") || ""

  // Brand logo (white/orange variant for the dark card), inlined so the image needs no network fetch
  const logoPng = await readFile(path.join(process.cwd(), "public", "logo-dark.png"))
  const logoSrc = `data:image/png;base64,${logoPng.toString("base64")}`

  // Real numbers only: colleges currently listed (Delhi NCR) and guide pages on the site
  let collegeCount = 0
  try { collegeCount = (await getAllColleges({ limit: 100 })).colleges.length } catch { /* backend down: hide the tile */ }
  const stats = [
    ...(collegeCount > 0 ? [{ label: "Colleges Listed", value: String(collegeCount) }] : []),
    { label: "Delhi Guides", value: String(GUIDE_INDEX.length) },
    { label: "Free Counselling", value: "Yes" },
  ]

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "1200px",
          height: "630px",
          background: "linear-gradient(135deg, #0A1628 0%, #1E3A5F 60%, #0d2744 100%)",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background grid pattern */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Orange accent line top */}
        <div style={{ display: "flex", height: "6px", background: "linear-gradient(90deg, #f97316, #ea580c)", width: "100%" }} />

        {/* Content */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 64px", justifyContent: "space-between" }}>

          {/* Top row: logo + category badge */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={300} height={74} alt="CollegeDelhi.in" style={{ objectFit: "contain" }} />
            {category && (
              <div style={{
                display: "flex",
                background: "rgba(249,115,22,0.2)",
                border: "1px solid rgba(249,115,22,0.4)",
                borderRadius: "999px",
                padding: "6px 16px",
                fontSize: "14px", fontWeight: 600, color: "#fb923c",
              }}>{category}</div>
            )}
          </div>

          {/* Main title */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{
              fontSize: title.length > 50 ? "42px" : "52px",
              fontWeight: 800,
              color: "white",
              lineHeight: 1.15,
              letterSpacing: "-1px",
              maxWidth: "900px",
            }}>{title}</div>
            <div style={{ fontSize: "22px", color: "#94a3b8", fontWeight: 500 }}>{sub}</div>
          </div>

          {/* Bottom stats bar */}
          <div style={{ display: "flex", gap: "32px", alignItems: "center" }}>
            {stats.map(({ label, value }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "24px", fontWeight: 800, color: "#f97316" }}>{value}</span>
                <span style={{ fontSize: "13px", color: "#64748b" }}>{label}</span>
              </div>
            ))}

            {/* URL badge */}
            <div style={{
              display: "flex",
              marginLeft: "auto",
              background: "rgba(255,255,255,0.08)",
              borderRadius: "8px",
              padding: "8px 16px",
              fontSize: "14px", color: "#94a3b8",
            }}>collegedelhi.in</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
