// Crawl a running site's own pages and list every internal link that does not resolve.
//   npm run check:links                       (live site)
//   npm run check:links -- http://localhost:3000
const base = (process.argv[2] || "https://www.collegedelhi.in").replace(/\/$/, "")
const xml = await (await fetch(`${base}/sitemap.xml`)).text()
const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)

async function pool(items, size, work) {
  let i = 0
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) await work(items[i++]) }))
}

const links = new Map()   // link -> first page that uses it
await pool(pages, 4, async (page) => {
  const html = await (await fetch(base + page)).text()
  for (const [, href] of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)/g))
    if (!/^\/(api|_next|uploads|admin)\b/.test(href) && !links.has(href)) links.set(href, page)
})
const broken = []
await pool([...links.keys()], 4, async (link) => {
  const res = await fetch(base + link, { method: "HEAD" })
  if (res.status >= 400) broken.push(`${res.status} ${link}  (on ${links.get(link)})`)
})
console.log(`${pages.length} pages, ${links.size} links, ${broken.length} broken`)
console.log(broken.sort().join("\n"))
process.exit(broken.length ? 1 : 0)
