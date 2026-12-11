// Serves a mini-express app over a real node http server so tests can use fetch().
import http from "node:http"
export function listen(app) {
  const server = http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = chunks.length ? Buffer.concat(chunks) : undefined
    const headers = new Headers()
    for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v)
    headers.set("x-forwarded-host", req.headers.host)
    const r = await app.handle(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body }))
    const out = {}
    r.headers.forEach((v, k) => { if (k !== "set-cookie") out[k] = v })
    out["set-cookie"] = r.headers.getSetCookie()
    res.writeHead(r.status, out)
    res.end(Buffer.from(await r.arrayBuffer()))
  })
  return new Promise((resolve) => server.listen(0, () => resolve(server)))
}
