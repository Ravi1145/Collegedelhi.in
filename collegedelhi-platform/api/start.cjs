// Hostinger's Node.js loader require()s the entry file, which cannot load an ES module that uses top-level await.
// This tiny CommonJS launcher imports the real server instead.
import("./src/server.js").catch((err) => {
  console.error("[api] failed to start:", err && err.stack ? err.stack : err)
  process.exit(1)
})
