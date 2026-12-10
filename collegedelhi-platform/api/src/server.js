import { buildApp } from "./app.js"
import { config } from "./config.js"
import { bootstrapAdmin } from "./bootstrap.js"

const app = await buildApp({ scheduler: true })
await bootstrapAdmin({ log: console.log, requirePassword: true })   // only when SEED_ADMIN_PASSWORD is set and there is no admin yet
app.listen(config.port, () => console.log(`[api] listening on :${config.port}`))
