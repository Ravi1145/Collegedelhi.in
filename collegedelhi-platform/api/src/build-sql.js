// Writes two files you can import in phpMyAdmin (Hostinger > Databases > phpMyAdmin > Import):
//   database/hostinger-schema.sql  all tables
//   database/hostinger-data.sql    starter colleges, courses, exams, blogs, Q&A, reviews, alumni, keyword plan, automations
// Import the schema first, then the data. The first admin is created by the API (see HOSTINGER.md).
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import mysql from "mysql2"
import { contentStatements } from "./seed-lib.js"
import { splitSql } from "./db.js"

const here = path.dirname(fileURLToPath(import.meta.url))
const sqlDir = path.resolve(here, "../sql")
const outDir = path.resolve(here, "../../database")
fs.mkdirSync(outDir, { recursive: true })

const files = fs.readdirSync(sqlDir).filter((f) => f.endsWith(".sql")).sort()
let schema = "-- CollegeDelhi schema for MySQL / MariaDB. Import this first.\nSET NAMES utf8mb4;\n\n"
schema += "CREATE TABLE IF NOT EXISTS _migrations (name varchar(120) not null primary key, applied_at datetime(3) not null default current_timestamp(3)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n"
for (const f of files) schema += `-- ${f}\n${splitSql(fs.readFileSync(path.join(sqlDir, f), "utf8")).map((s) => s + ";").join("\n\n")}\n\n`
schema += `INSERT IGNORE INTO _migrations(name) VALUES ${files.map((f) => `('${f}')`).join(",")};\n`
fs.writeFileSync(path.join(outDir, "hostinger-schema.sql"), schema)

const data = "-- CollegeDelhi starter content. Import AFTER hostinger-schema.sql. Safe to import twice.\nSET NAMES utf8mb4;\n\n" +
  contentStatements().map((s) => mysql.format(s.sql, s.params) + ";").join("\n") + "\n"
fs.writeFileSync(path.join(outDir, "hostinger-data.sql"), data)
console.log(`[build-sql] wrote database/hostinger-schema.sql (${files.length} migrations) and database/hostinger-data.sql (${(data.length / 1024).toFixed(0)} KB)`)
