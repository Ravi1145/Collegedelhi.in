// Two modes:
//  - dev (npm run dev): /api and /uploads are proxied to the API so the login cookie stays same-origin.
//  - export (npm run export): plain static files under /admin, copied next to the API, which serves them itself.
const API = process.env.API_URL || "http://localhost:5001"
const exporting = process.env.ADMIN_EXPORT === "1"

export default exporting
  ? { output: "export", trailingSlash: true, basePath: "/admin", images: { unoptimized: true } }
  : {
      async rewrites() {
        return [
          { source: "/api/:path*", destination: `${API}/api/:path*` },
          { source: "/uploads/:path*", destination: `${API}/uploads/:path*` },
        ]
      },
    }
