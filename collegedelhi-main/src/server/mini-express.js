// A tiny Express-compatible router that runs on the standard Web Request/Response objects, so the same
// route code works inside Next.js route handlers (and in tests via a plain node http server).
// Supported: app.get/post/put/patch/delete(path, ...handlers), app.use([path], fn), error handlers (4 args),
// req.{method,path,url,query,params,body,cookies,headers,ip,get(),file}, res.{status,json,send,set,cookie,clearCookie,redirect}.

const MAX_JSON = 2 * 1024 * 1024
const MAX_UPLOAD = 6 * 1024 * 1024

function compile(path) {
  const keys = []
  const src = path.split("/").map((seg) => {
    if (seg.startsWith(":")) { keys.push(seg.slice(1)); return "([^/]+)" }
    return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  }).join("/")
  return { re: new RegExp(`^${src}/?$`), keys }
}

function parseCookies(header) {
  const out = {}
  if (!header) return out
  for (const part of header.split(";")) {
    const i = part.indexOf("=")
    if (i < 0) continue
    const k = part.slice(0, i).trim()
    if (!k) continue
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()) } catch { out[k] = part.slice(i + 1).trim() }
  }
  return out
}

function serializeCookie(name, value, o = {}) {
  let s = `${name}=${encodeURIComponent(value)}`
  if (o.maxAge !== undefined) { s += `; Max-Age=${Math.floor(o.maxAge / 1000)}`; s += `; Expires=${new Date(Date.now() + o.maxAge).toUTCString()}` }
  s += `; Path=${o.path || "/"}`
  if (o.httpOnly) s += "; HttpOnly"
  if (o.secure) s += "; Secure"
  if (o.sameSite) s += `; SameSite=${String(o.sameSite).replace(/^./, (c) => c.toUpperCase())}`
  return s
}

class HttpError extends Error { constructor(status, message, type) { super(message); this.status = status; this.type = type } }

async function readBody(request, req) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return
  const ct = (request.headers.get("content-type") || "").toLowerCase()
  if (ct.includes("multipart/form-data")) {
    const len = Number(request.headers.get("content-length") || 0)
    if (len > MAX_UPLOAD) throw new HttpError(413, "Upload too large", "entity.too.large")
    let form
    try { form = await request.formData() } catch { throw new HttpError(400, "Invalid form", "entity.parse.failed") }
    const body = {}
    for (const [k, v] of form.entries()) {
      if (typeof v === "string") body[k] = v
      else if (k === "file" && !req.file) {
        if (v.size > MAX_UPLOAD) throw new HttpError(413, "Upload too large", "entity.too.large")
        req.file = { fieldname: k, originalname: v.name, mimetype: v.type, size: v.size, buffer: Buffer.from(await v.arrayBuffer()) }
      }
    }
    req.body = body
    return
  }
  const text = await request.text()
  if (text.length > MAX_JSON) throw new HttpError(413, "Body too large", "entity.too.large")
  if (!text) return
  if (ct.includes("application/json")) {
    try { req.body = JSON.parse(text) } catch { throw new HttpError(400, "Invalid JSON", "entity.parse.failed") }
  } else if (ct.includes("application/x-www-form-urlencoded")) {
    req.body = Object.fromEntries(new URLSearchParams(text))
  }
}

export function createApp() {
  const stack = []   // { method, path?, match?, handlers, error }

  const add = (method) => (path, ...handlers) => {
    stack.push({ method, ...compile(path), handlers: handlers.flat() })
    return app
  }
  const app = {
    get: add("GET"), post: add("POST"), put: add("PUT"), patch: add("PATCH"), delete: add("DELETE"),
    use(a, ...rest) {
      if (typeof a === "function") stack.push({ method: null, prefix: "", handlers: [a, ...rest].flat() })
      else stack.push({ method: null, prefix: a.replace(/\/$/, ""), handlers: rest.flat() })
      return app
    },
    set() { return app },
    disable() { return app },
  }

  app.handle = async function handle(request) {
    const url = new URL(request.url)
    const method = request.method.toUpperCase()
    const headers = {}
    request.headers.forEach((v, k) => { headers[k] = v })
    const state = { status: 200, headers: new Headers(), cookies: [], body: null, done: false }

    const xff = (headers["x-forwarded-for"] || "").split(",")[0].trim()
    const req = {
      method, url: url.pathname + url.search, path: url.pathname, headers, params: {}, body: undefined, file: undefined,
      query: Object.fromEntries([...url.searchParams.entries()]),
      cookies: parseCookies(headers.cookie),
      ip: xff || headers["x-real-ip"] || "local",
      get: (n) => headers[String(n).toLowerCase()],
    }
    const res = {
      get headersSent() { return state.done },
      status(c) { state.status = c; return res },
      set(k, v) { if (typeof k === "object") for (const [a, b] of Object.entries(k)) state.headers.set(a, String(b)); else state.headers.set(k, String(v)); return res },
      setHeader(k, v) { return res.set(k, v) },
      cookie(n, v, o) { state.cookies.push(serializeCookie(n, v, o)); return res },
      clearCookie(n, o = {}) { state.cookies.push(serializeCookie(n, "", { ...o, maxAge: 0 })); return res },
      json(obj) { state.headers.set("Content-Type", "application/json; charset=utf-8"); state.body = JSON.stringify(obj); state.done = true; return res },
      send(s) { if (!state.headers.has("Content-Type")) state.headers.set("Content-Type", "text/html; charset=utf-8"); state.body = typeof s === "string" ? s : JSON.stringify(s); state.done = true; return res },
      redirect(u) { state.status = 302; state.headers.set("Location", u); state.body = ""; state.done = true; return res },
      end() { state.done = true; return res },
    }

    // Walk the stack: each matching layer's handlers run in order; a handler calls next() to continue.
    const layers = []
    for (const l of stack) {
      if (l.method === null) {
        if (!l.prefix || req.path === l.prefix || req.path.startsWith(l.prefix + "/")) layers.push(l)
      } else if (l.method === method || (method === "HEAD" && l.method === "GET")) {
        const m = l.re.exec(req.path)
        if (m) layers.push({ ...l, params: Object.fromEntries(l.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) })
      }
    }
    const fns = []
    for (const l of layers) for (const h of l.handlers) fns.push({ h, params: l.params })

    let bodyErr = null
    try { await readBody(request, req) } catch (e) { bodyErr = e }

    // dispatch(index, error) resolves once the response is finished (or the stack is exhausted).
    const finish = (error) => {
      if (state.done) return
      if (error) {
        console.error("[api]", error)
        res.status(error.status || 500).json({ success: false, message: error.type === "entity.parse.failed" ? "Invalid JSON" : error.status && error.status < 500 ? error.message : "Something went wrong" })
      } else res.status(404).json({ success: false, message: "Not found" })
    }
    const dispatch = (from, error) => new Promise((resolve) => {
      let idx = from
      while (idx < fns.length && ((error && fns[idx].h.length !== 4) || (!error && fns[idx].h.length === 4))) idx++   // skip handlers that do not apply
      if (idx >= fns.length) { finish(error); return resolve() }
      const { h, params } = fns[idx]
      if (params) req.params = params
      let moved = false
      const next = (e) => { if (moved) return; moved = true; resolve(dispatch(idx + 1, e || null)) }
      const settle = () => {
        if (moved) return
        if (state.done) { moved = true; resolve() }
        else if (h.length < 3) next()
        else { moved = true; finish(new Error("handler finished without a response")); resolve() }   // never hang a request
      }
      try {
        const r = error ? h(error, req, res, next) : h(req, res, next)
        if (r && typeof r.then === "function") r.then(settle, next)
        else settle()
      } catch (e) { next(e) }
    })
    await dispatch(0, bodyErr)

    const out = new Headers(state.headers)
    for (const c of state.cookies) out.append("Set-Cookie", c)
    if (!out.has("Cache-Control")) out.set("Cache-Control", "no-store")
    const nullBody = state.status === 204 || state.status === 304 || method === "HEAD"
    return new Response(nullBody ? null : state.body, { status: state.status, headers: out })
  }
  return app
}
