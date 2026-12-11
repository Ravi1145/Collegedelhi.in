import { NextResponse, type NextRequest } from "next/server"

// Admin pages: send visitors without a login cookie to the sign-in page. The API still checks the signed token
// and the role on every request; this only avoids showing the panel shell to people who are clearly signed out.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname === "/admin/login") return NextResponse.next()
  if (!req.cookies.has("cd_access") && !req.cookies.has("cd_refresh")) {
    const url = req.nextUrl.clone()
    url.pathname = "/admin/login"
    url.search = ""
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = { matcher: ["/admin/:path*"] }
