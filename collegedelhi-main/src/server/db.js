// MySQL / MariaDB access (works with Hostinger's MySQL). One pool, one query() helper, automatic migrations.
//
// Connection: either DATABASE_URL=mysql://user:password@host:3306/dbname
//             or DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME
import { randomUUID } from "node:crypto"
import mysql from "mysql2/promise"
import { SQL_FILES } from "./sql.generated.js"

function connectionOptions() {
  const common = {
    charset: "utf8mb4",
    timezone: "Z",                 // JS Dates are written/read as UTC
    decimalNumbers: true,          // DECIMAL columns come back as numbers, not strings
    waitForConnections: true,
    connectionLimit: process.env.NEXT_PHASE === "phase-production-build" ? 2 : Number(process.env.DB_POOL_MAX || 8),
    maxIdle: 2,                    // hand idle connections back: the account has a fixed total
    idleTimeout: 30000,
    enableKeepAlive: true,
    connectTimeout: 15000,
  }
  if (process.env.DATABASE_URL) {
    const u = new URL(process.env.DATABASE_URL)
    return { ...common, host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.replace(/^\//, "") }
  }
  const { DB_HOST, DB_USER, DB_NAME } = process.env
  if (!DB_HOST || !DB_USER || !DB_NAME)
    throw new Error("Database is not configured. Set DATABASE_URL (mysql://user:password@host:3306/dbname) or DB_HOST, DB_USER, DB_PASSWORD, DB_NAME")
  return { ...common, host: DB_HOST, port: Number(process.env.DB_PORT || 3306), user: DB_USER, password: process.env.DB_PASSWORD || "", database: DB_NAME }
}

// One pool per server process, even when Next reloads modules in development.
const state = (globalThis.__cdDb ||= { pool: undefined, ready: undefined })

export function initDb() {
  if (state.ready) return state.ready
  state.ready = (async () => {
    const pool = mysql.createPool(connectionOptions())
    pool.pool.on("connection", (c) => c.query("SET time_zone='+00:00'"))
    try {
      await pool.query("select 1")
      state.pool = pool
      await migrate()
    } catch (e) {
      state.pool = undefined; state.ready = undefined   // allow a retry on the next request
      await pool.end().catch(() => {})
      throw e
    }
    return state.pool
  })()
  return state.ready
}

// Splits a .sql file into statements (no stored procedures/triggers are used, so a ";" at end of line is a safe boundary).
export function splitSql(text) {
  return text.split(/\r?\n/).filter((l) => !/^\s*--/.test(l)).join("\n")
    .split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean)
}

async function migrate() {
  const pool = state.pool
  await pool.query("create table if not exists _migrations (name varchar(120) not null primary key, applied_at datetime(3) not null default current_timestamp(3)) engine=InnoDB default charset=utf8mb4")
  const [done] = await pool.query("select name from _migrations")
  const have = new Set(done.map((r) => r.name))
  for (const f of Object.keys(SQL_FILES).sort()) {
    if (have.has(f)) continue
    for (const stmt of splitSql(SQL_FILES[f])) await pool.query(stmt)
    await pool.query("insert into _migrations(name) values(?)", [f])
    console.log("[db] applied", f)
  }
}

// Returns { rows, affected, insertId }. Use ? placeholders. Never pass arrays as params.
export async function query(sql, params = []) {
  const p = await initDb()
  const [r] = await p.query(sql, params.map((v) => (v === undefined ? null : v)))
  return Array.isArray(r) ? { rows: r, affected: 0, insertId: 0 } : { rows: [], affected: r.affectedRows, insertId: r.insertId }
}

export const newId = () => randomUUID()
export const isDup = (e) => e?.code === "ER_DUP_ENTRY" || e?.errno === 1062
export async function closeDb() { if (state.pool) await state.pool.end(); state.pool = undefined; state.ready = undefined }
export const applied = async () => (await query("select name from _migrations order by name")).rows.map((r) => r.name)
